const express = require('express');
const { getVersions, restoreVersion } = require('../controllers/versionController');

const router = express.Router({ mergeParams: true });

router.get('/', getVersions);
router.post('/:versionId/restore', restoreVersion);

module.exports = router;
