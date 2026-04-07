const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.accessTokenSecret,
    { expiresIn: env.accessTokenTtl }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      version: user.refreshTokenVersion,
    },
    env.refreshTokenSecret,
    { expiresIn: env.refreshTokenTtl }
  );
}

function signResetToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
    },
    env.resetTokenSecret,
    { expiresIn: '30m' }
  );
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.refreshTokenSecret);
}

function verifyResetToken(token) {
  return jwt.verify(token, env.resetTokenSecret);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  signResetToken,
  verifyRefreshToken,
  verifyResetToken,
};
