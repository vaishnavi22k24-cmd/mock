const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const {
  register,
  login,
  forgotPassword,
  resetPassword,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

const passwordRules = body('password')
  .isString()
  .isLength({ min: 8, max: 128 })
  .withMessage('Password must be 8-128 characters')
  .matches(/[A-Za-z]/)
  .withMessage('Password must contain at least one letter')
  .matches(/\d/)
  .withMessage('Password must contain at least one number');

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Full name is required').isLength({ max: 100 }).withMessage('Name is too long'),
    body('email').isEmail().withMessage('Please enter a valid email address').normalizeEmail(),
    passwordRules,
  ],
  validate,
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Please enter a valid email address').normalizeEmail(),
    body('password').isString().notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

router.post(
  '/forgot-password',
  authLimiter,
  [body('email').isEmail().withMessage('Please enter a valid email address').normalizeEmail()],
  validate,
  forgotPassword
);

router.post(
  '/reset-password',
  authLimiter,
  [body('token').trim().notEmpty().withMessage('Reset token is required'), passwordRules],
  validate,
  resetPassword
);

router.get('/me', protect, getMe);

module.exports = router;
