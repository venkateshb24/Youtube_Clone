const nodemailer = require('nodemailer');
const { env } = require('../config/env');

const transporter = nodemailer.createTransport({
  jsonTransport: true,
});

async function sendPasswordResetEmail({ to, resetUrl }) {
  const info = await transporter.sendMail({
    from: env.emailFrom,
    to,
    subject: 'Reset your password',
    text: `Reset your password using this link: ${resetUrl}`,
  });

  return info.message;
}

module.exports = { sendPasswordResetEmail };
