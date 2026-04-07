const crypto = require('crypto');

const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');
const {
  signAccessToken,
  signRefreshToken,
  signResetToken,
  verifyRefreshToken,
  verifyResetToken,
} = require('../services/tokenService');
const { sendPasswordResetEmail } = require('../services/emailService');
const { env } = require('../config/env');

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    channelName: user.channelName,
    channelDescription: user.channelDescription,
    subscribersCount: user.subscribersCount,
    role: user.role,
  };
}

function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

const register = asyncHandler(async (req, res) => {
  const existingUser = await User.findOne({ email: req.body.email.toLowerCase() });
  if (existingUser) {
    throw new AppError('Email already in use', 409);
  }

  const user = await User.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    channelName: req.body.channelName || req.body.name,
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setRefreshCookie(res, refreshToken);

  return sendResponse(
    res,
    {
      message: 'Registration successful',
      accessToken,
      user: sanitizeUser(user),
    },
    201
  );
});

const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setRefreshCookie(res, refreshToken);

  return sendResponse(res, {
    message: 'Login successful',
    accessToken,
    user: sanitizeUser(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('refreshToken');
  return sendResponse(res, { message: 'Logged out successfully' });
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) {
    throw new AppError('Refresh token missing', 401);
  }

  const decoded = verifyRefreshToken(token);
  const user = await User.findById(decoded.sub);
  if (!user || user.refreshTokenVersion !== decoded.version) {
    throw new AppError('Invalid refresh token', 401);
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setRefreshCookie(res, refreshToken);

  return sendResponse(res, {
    message: 'Token refreshed',
    accessToken,
    user: sanitizeUser(user),
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select(
    '+resetPasswordToken +resetPasswordExpiresAt'
  );

  if (user) {
    const resetToken = signResetToken(user);
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const resetUrl = `${env.clientUrl}/reset-password?token=${resetToken}`;
    await sendPasswordResetEmail({ to: user.email, resetUrl });
  }

  return sendResponse(res, {
    message: 'If the account exists, a password reset link has been generated',
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const decoded = verifyResetToken(req.body.token);
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.body.token)
    .digest('hex');

  const user = await User.findOne({
    _id: decoded.sub,
    resetPasswordToken: hashedToken,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpiresAt');

  if (!user) {
    throw new AppError('Reset token is invalid or expired', 400);
  }

  user.password = req.body.password;
  user.refreshTokenVersion += 1;
  user.resetPasswordToken = null;
  user.resetPasswordExpiresAt = null;
  await user.save();

  return sendResponse(res, { message: 'Password reset successful' });
});

const getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, { user: sanitizeUser(req.user) });
});

module.exports = {
  register,
  login,
  logout,
  refresh,
  forgotPassword,
  resetPassword,
  getMe,
  sanitizeUser,
};
