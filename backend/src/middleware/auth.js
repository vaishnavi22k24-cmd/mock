const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const ApiError = require('../utils/ApiError');

const protect = async (req, res, next) => {
  try {
    let token;
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
      token = header.split(' ')[1];
    }
    if (!token) {
      throw new ApiError(401, 'Not authorized. Please log in to continue.');
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      throw new ApiError(401, 'Account associated with this token no longer exists.');
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Session expired or invalid token. Please log in again.'));
    }
    return next(err);
  }
};

const optionalAuth = async (req, _res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
      const token = header.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    }
  } catch (_err) {
    // ignore invalid optional token
  }
  next();
};

const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || (roles.length && !roles.includes(req.user.role))) {
    return next(new ApiError(403, 'You do not have permission to perform this action.'));
  }
  next();
};

// Ownership middleware: ensures the portfolio in :id belongs to req.user
const checkPortfolioOwnership = async (req, _res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      throw new ApiError(404, 'Portfolio not found.');
    }
    if (String(portfolio.userId) !== String(req.user._id)) {
      throw new ApiError(403, 'You do not have permission to access or modify this portfolio.');
    }
    req.portfolio = portfolio;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect, optionalAuth, authorize, checkPortfolioOwnership };
