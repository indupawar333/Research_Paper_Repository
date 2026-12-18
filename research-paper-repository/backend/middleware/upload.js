const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const dir = path.join(__dirname, '..', 'uploads');

const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}.pdf`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    file.mimetype === 'application/pdf' ? cb(null, true) : cb(Object.assign(new Error('Only PDF files are allowed'), { status: 400 })),
});

module.exports = { upload, dir };
