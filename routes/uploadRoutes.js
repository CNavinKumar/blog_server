const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const isFeatured = req.baseUrl.includes('featured') || req.path.includes('featured');
    const dest = isFeatured ? 'uploads/featured/' : 'uploads/content/';
    cb(null, dest);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// File filter (jpg, png, webp only)
const fileFilter = (req, file, cb) => {
  const allowedExtensions = /jpeg|jpg|png|webp/;
  const ext = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedExtensions.test(file.mimetype);

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, JPG, PNG, and WebP image formats are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: fileFilter,
});

// @desc    Upload featured image
// @route   POST /api/upload/featured
// @access  Private (Admin)
router.post('/featured', protect, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please provide an image file' });
  }

  const imageUrl = `/uploads/featured/${req.file.filename}`;
  res.status(200).json({
    success: true,
    message: 'Featured image uploaded successfully',
    imageUrl: imageUrl,
  });
});

// @desc    Upload content inline image
// @route   POST /api/upload/content
// @access  Private (Admin)
router.post('/content', protect, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please provide an image file' });
  }

  const imageUrl = `/uploads/content/${req.file.filename}`;
  res.status(200).json({
    success: true,
    message: 'Content image uploaded successfully',
    imageUrl: imageUrl,
  });
});

module.exports = router;
