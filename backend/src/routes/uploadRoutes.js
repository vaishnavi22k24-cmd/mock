const express = require('express');
const rateLimit = require('express-rate-limit');
const { uploadImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/image', protect, uploadLimiter, upload.single('image'), uploadImage);
router.post('/', protect, uploadLimiter, upload.single('image'), uploadImage);

module.exports = router;
