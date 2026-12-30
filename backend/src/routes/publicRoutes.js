const express = require('express');
const rateLimit = require('express-rate-limit');
const { getPublicPortfolio } = require('../controllers/portfolioController');

const router = express.Router();

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

router.get('/portfolios/:slug', publicLimiter, getPublicPortfolio);

module.exports = router;
