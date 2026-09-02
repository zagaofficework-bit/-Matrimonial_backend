const nodemailer = require('nodemailer');
const env = require('../config/env');

const transporter = nodemailer.createTransport({
  host: env.email.host,
  port: env.email.port,

  // Port 465 = SSL
  // Port 587 = STARTTLS
  secure: env.email.port === 465,

  auth: {
    user: env.email.user,
    pass: env.email.password
  }
});

async function sendEmail(to, subject, text) {
  // If email configuration is missing, use mock mode
  if (!env.email.user || !env.email.password) {
    console.log(
      `[email:mock] To: ${to} | Subject: ${subject} | ${text}`
    );

    return { mock: true };
  }

  try {
    const result = await transporter.sendMail({
      from: env.email.user,
      to,
      subject,
      text
    });

    console.log(`[email:sent] To: ${to} | Message ID: ${result.messageId}`);

    return result;
  } catch (err) {
    console.error(
      `[email:error] Failed to send to ${to}:`,
      err.message
    );

    throw err;
  }
}

module.exports = {
  sendEmail
};