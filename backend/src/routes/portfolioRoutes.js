const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, param } = require('express-validator');
const {
  createPortfolio,
  getPortfolios,
  getPortfolioStats,
  getPortfolioById,
  updatePortfolio,
  deletePortfolio,
  publishPortfolio,
  unpublishPortfolio,
  addProject,
  updateProject,
  deleteProject,
  getAnalytics,
} = require('../controllers/portfolioController');
const { protect, checkPortfolioOwnership } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { CATEGORIES } = require('../models/Portfolio');

const router = express.Router();

const publishLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(protect);

router.get('/stats', getPortfolioStats);

router.get('/', getPortfolios);
router.post(
  '/',
  [body('title').optional().trim().isLength({ min: 1, max: 150 }).withMessage('Title must be 1-150 characters')],
  validate,
  createPortfolio
);

router.get('/:id', [param('id').isMongoId().withMessage('Invalid portfolio ID')], validate, checkPortfolioOwnership, getPortfolioById);
router.put('/:id', [param('id').isMongoId().withMessage('Invalid portfolio ID')], validate, checkPortfolioOwnership, updatePortfolio);
router.delete('/:id', [param('id').isMongoId().withMessage('Invalid portfolio ID')], validate, checkPortfolioOwnership, deletePortfolio);

router.post(
  '/:id/publish',
  publishLimiter,
  [param('id').isMongoId().withMessage('Invalid portfolio ID')],
  validate,
  checkPortfolioOwnership,
  publishPortfolio
);
router.post(
  '/:id/unpublish',
  publishLimiter,
  [param('id').isMongoId().withMessage('Invalid portfolio ID')],
  validate,
  checkPortfolioOwnership,
  unpublishPortfolio
);

router.get('/:id/analytics', [param('id').isMongoId().withMessage('Invalid portfolio ID')], validate, checkPortfolioOwnership, getAnalytics);

router.post(
  '/:id/projects',
  [param('id').isMongoId().withMessage('Invalid portfolio ID'), body('projectName').trim().notEmpty().withMessage('Project name is required')],
  validate,
  checkPortfolioOwnership,
  addProject
);
router.put(
  '/:id/projects/:projectId',
  [param('id').isMongoId().withMessage('Invalid portfolio ID'), param('projectId').isMongoId().withMessage('Invalid project ID')],
  validate,
  checkPortfolioOwnership,
  updateProject
);
router.delete(
  '/:id/projects/:projectId',
  [param('id').isMongoId().withMessage('Invalid portfolio ID'), param('projectId').isMongoId().withMessage('Invalid project ID')],
  validate,
  checkPortfolioOwnership,
  deleteProject
);

module.exports = router;
