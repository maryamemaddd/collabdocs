const multer = require('multer');
const path = require('path');

const ALLOWED_EXTENSIONS = ['.txt', '.md'];
const maxFileSizeMb = Number(process.env.MAX_FILE_SIZE_MB) || 2;

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    const err = new Error('Only .txt and .md files are supported.');
    err.statusCode = 400;
    return cb(err, false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxFileSizeMb * 1024 * 1024,
  },
});

module.exports = upload;
