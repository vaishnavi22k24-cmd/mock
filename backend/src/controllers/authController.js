const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const { cleanText, isStrongPassword } = require('../utils/sanitize');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!isStrongPassword(password)) {
    throw new ApiError(400, 'Password must be 8-128 characters and include at least one letter and one number.');
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new ApiError(400, 'Password and confirm password do not match.');
  }

  const normalizedEmail = String(email || '').toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists. Please log in.');
  }

  const user = await User.create({
    name: cleanText(name, 100),
    email: normalizedEmail,
    password,
  });

  const token = generateToken(user._id);
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: user.toPublicJSON(),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = generateToken(user._id);
  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: user.toPublicJSON(),
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase().trim() });

  const message = 'If an account exists for this email, password reset instructions have been generated.';

  if (!user) {
    return res.status(200).json({ success: true, message });
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  // Email delivery is not configured without SMTP credentials; in development expose token so user can reset immediately.
  console.log(`[auth] Password reset requested for ${user.email}. Token (30 min): ${resetToken}`);

  res.status(200).json({
    success: true,
    message: 'Password reset token generated. Enter it on the Reset Password screen (valid for 30 minutes).',
    resetToken: process.env.NODE_ENV === 'production' ? undefined : resetToken,
    note:
      'SMTP email delivery is not configured. Copy the reset token shown here to reset your password immediately.',
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, password, confirmPassword } = req.body;
  if (!token) throw new ApiError(400, 'Reset token is required.');
  if (!isStrongPassword(password)) {
    throw new ApiError(400, 'Password must be 8-128 characters and include at least one letter and one number.');
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new ApiError(400, 'Password and confirm password do not match.');
  }

  const hashedToken = crypto.createHash('sha256').update(String(token).trim()).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired.');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  const newJwt = generateToken(user._id);
  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You are now logged in.',
    token: newJwt,
    user: user.toPublicJSON(),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user.toPublicJSON() });
});

module.exports = { register, login, forgotPassword, resetPassword, getMe };
