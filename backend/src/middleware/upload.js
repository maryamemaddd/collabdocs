const multer = require('multer');
const path = require('path');

const ALLOWED_EXTENSIONS = ['.txt', '.md', '.docx'];
const maxFileSizeMb = Number(process.env.MAX_FILE_SIZE_MB) || 5;

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    const err = new Error('Only .txt, .md, and .docx files are supported.');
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
