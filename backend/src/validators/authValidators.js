const { body } = require('express-validator');

const registerValidator = [
  body('name').trim().notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('channelName').optional().trim().notEmpty(),
];

const loginValidator = [body('email').isEmail(), body('password').notEmpty()];

const forgotPasswordValidator = [body('email').isEmail()];

const resetPasswordValidator = [
  body('token').notEmpty(),
  body('password').isLength({ min: 6 }),
];

module.exports = {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
};
