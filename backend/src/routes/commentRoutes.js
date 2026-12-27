const express = require('express');
const {
  getComments,
  addComment,
  addReply,
  toggleResolveComment,
  deleteComment,
} = require('../controllers/commentController');

const router = express.Router({ mergeParams: true });

router.get('/', getComments);
router.post('/', addComment);
router.post('/:commentId/replies', addReply);
router.patch('/:commentId/resolve', toggleResolveComment);
router.delete('/:commentId', deleteComment);

module.exports = router;
