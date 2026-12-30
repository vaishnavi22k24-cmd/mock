const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const Analytics = require('../models/Analytics');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { cleanText, cleanUrl, isStrongPassword } = require('../utils/sanitize');

const computeProfileCompletion = (user, portfolios) => {
  const checks = [
    { label: 'Full name added', done: Boolean(user.name) },
    { label: 'Profile picture uploaded', done: Boolean(user.profileImage) },
    { label: 'Short bio added', done: Boolean(user.bio) },
  ];
  const first = portfolios[0];
  if (first) {
    checks.push({ label: 'Portfolio summary written', done: Boolean(first.summary || first.personalInformation?.professionalSummary) });
    checks.push({ label: 'Skills added', done: (first.skills || []).length >= 3 });
    checks.push({ label: 'Projects added', done: (first.projects || []).length >= 1 });
  } else {
    checks.push({ label: 'Portfolio summary written', done: false });
    checks.push({ label: 'Skills added', done: false });
    checks.push({ label: 'Projects added', done: false });
  }
  const completed = checks.filter((c) => c.done).length;
  return {
    percentage: Math.round((completed / checks.length) * 100),
    completed,
    total: checks.length,
    checks,
  };
};

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found.');

  const portfolios = await Portfolio.find({ userId: user._id }).select('status views summary personalInformation skills projects updatedAt');
  const totalPortfolios = portfolios.length;
  const publishedPortfolios = portfolios.filter((p) => p.status === 'published').length;
  const draftPortfolios = totalPortfolios - publishedPortfolios;
  const totalViews = portfolios.reduce((sum, p) => sum + (p.views || 0), 0);

  res.status(200).json({
    success: true,
    user: user.toPublicJSON(),
    stats: { totalPortfolios, publishedPortfolios, draftPortfolios, totalViews },
    profileCompletion: computeProfileCompletion(user, portfolios),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (req.body.name !== undefined) {
    const name = cleanText(req.body.name, 100);
    if (!name || name.length < 2) throw new ApiError(400, 'Name must be at least 2 characters.');
    user.name = name;
  }
  if (req.body.email !== undefined) {
    const email = String(req.body.email).toLowerCase().trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new ApiError(400, 'Please provide a valid email address.');
    if (email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing) throw new ApiError(409, 'This email address is already in use by another account.');
      user.email = email;
    }
  }
  if (req.body.profileImage !== undefined) {
    user.profileImage = cleanUrl(req.body.profileImage);
  }
  if (req.body.bio !== undefined) {
    user.bio = cleanText(req.body.bio, 500);
  }

  await user.save();
  res.status(200).json({ success: true, message: 'Profile updated successfully.', user: user.toPublicJSON() });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required.');
  }
  if (!isStrongPassword(newPassword)) {
    throw new ApiError(400, 'New password must be 8-128 characters and include at least one letter and one number.');
  }
  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    throw new ApiError(400, 'New password and confirm password do not match.');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.matchPassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();
  res.status(200).json({ success: true, message: 'Password changed successfully.' });
});

const deleteAccount = asyncHandler(async (req, res) => {
  const { password, confirmText } = req.body || {};
  if (!password || typeof password !== 'string') {
    throw new ApiError(400, 'Your current password is required to delete your account.');
  }
  if (confirmText !== undefined && String(confirmText).toUpperCase() !== 'DELETE') {
    throw new ApiError(400, 'Confirmation text must be DELETE.');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) throw new ApiError(404, 'User not found.');
  const ok = await user.matchPassword(password);
  if (!ok) throw new ApiError(401, 'Password is incorrect. Account not deleted.');

  const portfolios = await Portfolio.find({ userId: user._id }).select('_id');
  const ids = portfolios.map((p) => p._id);
  await Analytics.deleteMany({ portfolioId: { $in: ids } });
  await Portfolio.deleteMany({ userId: user._id });
  await User.findByIdAndDelete(user._id);

  res.status(200).json({ success: true, message: 'Your account and all portfolios have been permanently deleted.' });
});

module.exports = { getProfile, updateProfile, changePassword, deleteAccount };
