const Comment = require('../models/Comment');
const Document = require('../models/Document');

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

exports.getComments = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found.' });

    const role = getUserRole(doc, req.user._id);
    if (!role) return res.status(403).json({ message: 'Access denied.' });

    const comments = await Comment.find({ document: doc._id })
      .populate('author', 'name email')
      .populate('replies.author', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ comments });
  } catch (error) {
    next(error);
  }
};

exports.addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required.' });
    }

    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found.' });

    const role = getUserRole(doc, req.user._id);
    if (!role) return res.status(403).json({ message: 'Access denied.' });

    const comment = await Comment.create({
      document: doc._id,
      author: req.user._id,
      text: text.trim(),
    });

    await comment.populate('author', 'name email');
    return res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
};

exports.addReply = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Reply text is required.' });
    }

    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found.' });

    const role = getUserRole(doc, req.user._id);
    if (!role) return res.status(403).json({ message: 'Access denied.' });

    const comment = await Comment.findOne({ _id: req.params.commentId, document: doc._id });
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });

    comment.replies.push({ author: req.user._id, text: text.trim() });
    await comment.save();
    await comment.populate('author', 'name email');
    await comment.populate('replies.author', 'name email');

    return res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
};

exports.toggleResolveComment = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found.' });

    const role = getUserRole(doc, req.user._id);
    if (!role) return res.status(403).json({ message: 'Access denied.' });

    const comment = await Comment.findOne({ _id: req.params.commentId, document: doc._id });
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });

    comment.resolved = !comment.resolved;
    await comment.save();
    await comment.populate('author', 'name email');
    await comment.populate('replies.author', 'name email');

    return res.status(200).json({ comment });
  } catch (error) {
    next(error);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found.' });

    const role = getUserRole(doc, req.user._id);
    if (!role) return res.status(403).json({ message: 'Access denied.' });

    const comment = await Comment.findOne({ _id: req.params.commentId, document: doc._id });
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });

    const isAuthor = comment.author.toString() === req.user._id.toString();
    if (!isAuthor && role !== 'owner') {
      return res.status(403).json({ message: 'Only the comment author or document owner can delete this comment.' });
    }

    await comment.deleteOne();
    return res.status(200).json({ message: 'Comment deleted.' });
  } catch (error) {
    next(error);
  }
};
