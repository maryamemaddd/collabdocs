const Document = require('../models/Document');
const DocumentVersion = require('../models/DocumentVersion');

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

exports.getVersions = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found.' });

    const role = getUserRole(doc, req.user._id);
    if (!role) return res.status(403).json({ message: 'Access denied.' });

    const versions = await DocumentVersion.find({ document: doc._id })
      .populate('savedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(30);

    return res.status(200).json({ versions });
  } catch (error) {
    next(error);
  }
};

exports.restoreVersion = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found.' });

    const role = getUserRole(doc, req.user._id);
    if (role !== 'owner' && role !== 'editor') {
      return res.status(403).json({ message: 'Only owners and editors can restore versions.' });
    }

    const version = await DocumentVersion.findOne({ _id: req.params.versionId, document: doc._id });
    if (!version) return res.status(404).json({ message: 'Version not found.' });

    // Protect current document state by saving a snapshot before restoring
    await DocumentVersion.create({
      document: doc._id,
      title: doc.title,
      content: doc.content,
      savedBy: req.user._id,
    });

    doc.title = version.title;
    doc.content = version.content;
    await doc.save();
    await doc.populate('owner', 'name email');
    await doc.populate('collaborators.user', 'name email');

    return res.status(200).json({
      document: { ...doc.toObject(), role },
    });
  } catch (error) {
    next(error);
  }
};
