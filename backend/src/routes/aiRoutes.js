const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const {
  generateSummary,
  generateDescription,
  improveContent,
  generateHeadline,
  suggestSkills,
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'AI generation rate limit reached. Please try again shortly.' },
});

router.use(protect, aiLimiter);

router.post(
  '/generate-summary',
  [body('text').optional().isString().isLength({ max: 2000 }).withMessage('Text is too long')],
  validate,
  generateSummary
);
router.post(
  '/generate-description',
  [body('text').optional().isString().isLength({ max: 2000 }).withMessage('Text is too long')],
  validate,
  generateDescription
);
router.post(
  '/improve-content',
  [body('text').trim().notEmpty().withMessage('Please provide content to improve').isLength({ max: 5000 }).withMessage('Text is too long')],
  validate,
  improveContent
);
router.post('/generate-headline', generateHeadline);
router.post('/suggest-skills', suggestSkills);

module.exports = router;
