const express = require('express');
const {
  getDocuments,
  createDocument,
  getDocumentById,
  updateDocument,
  deleteDocument,
  uploadDocument,
  shareDocument,
  updateCollaboratorRole,
  removeCollaborator,
} = require('../controllers/documentController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const commentRoutes = require('./commentRoutes');
const versionRoutes = require('./versionRoutes');

const router = express.Router();

router.use(protect);

router.get('/', getDocuments);
router.post('/', createDocument);
router.post('/upload', upload.single('file'), uploadDocument);
router.get('/:id', getDocumentById);
router.put('/:id', updateDocument);
router.delete('/:id', deleteDocument);
router.post('/:id/share', shareDocument);
router.patch('/:id/share/:userId', updateCollaboratorRole);
router.delete('/:id/share/:userId', removeCollaborator);

router.use('/:id/comments', commentRoutes);
router.use('/:id/versions', versionRoutes);

module.exports = router;
