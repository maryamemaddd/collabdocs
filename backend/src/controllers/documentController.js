const path = require('path');
const mammoth = require('mammoth');
const Document = require('../models/Document');
const DocumentVersion = require('../models/DocumentVersion');
const User = require('../models/User');
const { convertTextToHtml } = require('../utils/textToHtml');

const getUserRole = (doc, userId) => {
  const uid = userId.toString();
  const ownerId = doc.owner._id ? doc.owner._id.toString() : doc.owner.toString();
  if (ownerId === uid) return 'owner';

  const collab = doc.collaborators.find((c) => {
    const cid = c.user._id ? c.user._id.toString() : c.user.toString();
    return cid === uid;
  });
  return collab ? collab.role : null;
};

exports.getDocuments = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const search = (req.query.search || '').trim();
    const searchFilter = search ? { title: { $regex: search, $options: 'i' } } : {};

    const [ownedDocs, sharedDocs] = await Promise.all([
      Document.find({ owner: userId, ...searchFilter })
        .populate('owner', 'name email')
        .populate('collaborators.user', 'name email')
        .sort({ updatedAt: -1 }),
      Document.find({ 'collaborators.user': userId, ...searchFilter })
        .populate('owner', 'name email')
        .populate('collaborators.user', 'name email')
        .sort({ updatedAt: -1 }),
    ]);

    return res.status(200).json({
      owned: ownedDocs.map((doc) => ({ ...doc.toObject(), role: 'owner' })),
      shared: sharedDocs.map((doc) => ({
        ...doc.toObject(),
        role: getUserRole(doc, userId),
      })),
    });
  } catch (error) {
    next(error);
  }
};

exports.createDocument = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const doc = await Document.create({
      title: (title && title.trim()) || 'Untitled Document',
      content: content || '<p></p>',
      owner: req.user._id,
    });

    await doc.populate('owner', 'name email');

    return res.status(201).json({
      document: { ...doc.toObject(), role: 'owner' },
    });
  } catch (error) {
    next(error);
  }
};

exports.getDocumentById = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('collaborators.user', 'name email');

    if (!doc) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    const role = getUserRole(doc, req.user._id);
    if (!role) {
      return res.status(403).json({ message: 'You do not have permission to view this document.' });
    }

    return res.status(200).json({
      document: { ...doc.toObject(), role },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateDocument = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    const role = getUserRole(doc, req.user._id);
    if (role !== 'owner' && role !== 'editor') {
      return res.status(403).json({ message: 'You do not have permission to edit this document.' });
    }

    const { title, content } = req.body;
    if (title !== undefined) {
      const trimmed = title.trim();
      if (!trimmed) {
        return res.status(400).json({ message: 'Document title cannot be empty.' });
      }
      doc.title = trimmed;
    }

    if (content !== undefined) {
      doc.content = content;
    }

    await doc.save();

    // Create a version snapshot at most once every 2 minutes to avoid keystroke bloat
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const recentVersion = await DocumentVersion.findOne({
      document: doc._id,
      createdAt: { $gte: twoMinutesAgo },
    });
    if (!recentVersion) {
      await DocumentVersion.create({
        document: doc._id,
        title: doc.title,
        content: doc.content,
        savedBy: req.user._id,
      });
    }

    await doc.populate('owner', 'name email');
    await doc.populate('collaborators.user', 'name email');

    return res.status(200).json({
      document: { ...doc.toObject(), role },
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteDocument = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    const role = getUserRole(doc, req.user._id);
    if (role !== 'owner') {
      return res.status(403).json({ message: 'Only the document owner can delete this document.' });
    }

    await doc.deleteOne();
    return res.status(200).json({ message: 'Document deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a .txt, .md, or .docx file to upload.' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    const baseTitle = path.basename(req.file.originalname, ext).trim() || 'Uploaded Document';

    let htmlContent = '<p></p>';
    if (ext === '.docx') {
      try {
        const result = await mammoth.convertToHtml({ buffer: req.file.buffer });
        htmlContent = result.value || '<p></p>';
      } catch {
        return res.status(400).json({
          message: 'Unable to parse this .docx file. Please ensure it is a valid, uncorrupted Word document.',
        });
      }
    } else {
      const rawText = req.file.buffer.toString('utf-8');
      htmlContent = convertTextToHtml(rawText, ext);
    }

    const doc = await Document.create({
      title: baseTitle,
      content: htmlContent,
      owner: req.user._id,
    });

    await doc.populate('owner', 'name email');

    return res.status(201).json({
      document: { ...doc.toObject(), role: 'owner' },
    });
  } catch (error) {
    next(error);
  }
};

exports.shareDocument = async (req, res, next) => {
  try {
    const { email, role } = req.body;

    if (!email || !['viewer', 'editor'].includes(role)) {
      return res.status(400).json({ message: 'Valid email and role (viewer or editor) are required.' });
    }

    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    if (getUserRole(doc, req.user._id) !== 'owner') {
      return res.status(403).json({ message: 'Only the document owner can manage sharing.' });
    }

    const targetUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (!targetUser) {
      return res.status(404).json({ message: 'No registered user found with that email.' });
    }

    if (targetUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot share a document with yourself.' });
    }

    const existingIndex = doc.collaborators.findIndex(
      (c) => c.user.toString() === targetUser._id.toString()
    );

    if (existingIndex >= 0) {
      doc.collaborators[existingIndex].role = role;
    } else {
      doc.collaborators.push({ user: targetUser._id, role });
    }

    await doc.save();

    // Create a version snapshot at most once every 2 minutes to avoid keystroke bloat
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const recentVersion = await DocumentVersion.findOne({
      document: doc._id,
      createdAt: { $gte: twoMinutesAgo },
    });
    if (!recentVersion) {
      await DocumentVersion.create({
        document: doc._id,
        title: doc.title,
        content: doc.content,
        savedBy: req.user._id,
      });
    }

    await doc.populate('owner', 'name email');
    await doc.populate('collaborators.user', 'name email');

    return res.status(200).json({
      document: { ...doc.toObject(), role: 'owner' },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCollaboratorRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['viewer', 'editor'].includes(role)) {
      return res.status(400).json({ message: 'Valid role (viewer or editor) is required.' });
    }

    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    if (getUserRole(doc, req.user._id) !== 'owner') {
      return res.status(403).json({ message: 'Only the document owner can manage sharing.' });
    }

    if (req.params.userId === doc.owner.toString()) {
      return res.status(400).json({ message: 'Document owner permissions cannot be changed.' });
    }

    const collaborator = doc.collaborators.find(
      (c) => c.user.toString() === req.params.userId
    );
    if (!collaborator) {
      return res.status(404).json({ message: 'Collaborator not found on this document.' });
    }

    collaborator.role = role;
    await doc.save();

    // Create a version snapshot at most once every 2 minutes to avoid keystroke bloat
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const recentVersion = await DocumentVersion.findOne({
      document: doc._id,
      createdAt: { $gte: twoMinutesAgo },
    });
    if (!recentVersion) {
      await DocumentVersion.create({
        document: doc._id,
        title: doc.title,
        content: doc.content,
        savedBy: req.user._id,
      });
    }

    await doc.populate('owner', 'name email');
    await doc.populate('collaborators.user', 'name email');

    return res.status(200).json({
      document: { ...doc.toObject(), role: 'owner' },
    });
  } catch (error) {
    next(error);
  }
};

exports.removeCollaborator = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    if (getUserRole(doc, req.user._id) !== 'owner') {
      return res.status(403).json({ message: 'Only the document owner can manage sharing.' });
    }

    doc.collaborators = doc.collaborators.filter(
      (c) => c.user.toString() !== req.params.userId
    );

    await doc.save();

    // Create a version snapshot at most once every 2 minutes to avoid keystroke bloat
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const recentVersion = await DocumentVersion.findOne({
      document: doc._id,
      createdAt: { $gte: twoMinutesAgo },
    });
    if (!recentVersion) {
      await DocumentVersion.create({
        document: doc._id,
        title: doc.title,
        content: doc.content,
        savedBy: req.user._id,
      });
    }

    await doc.populate('owner', 'name email');
    await doc.populate('collaborators.user', 'name email');

    return res.status(200).json({
      document: { ...doc.toObject(), role: 'owner' },
    });
  } catch (error) {
    next(error);
  }
};
