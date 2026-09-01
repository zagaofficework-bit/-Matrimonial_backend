const nodemailer = require('nodemailer');
const env = require('../config/env');

const transporter = nodemailer.createTransport({
  host: env.smtp.host,
  port: env.smtp.port,
  // Port 465 requires an implicit TLS connection (secure: true).
  // Port 587 (and others) use STARTTLS, so secure must be false there.
  // Hardcoding this to false broke sending on port-465 SMTP providers.
  secure: env.smtp.port === 465,
  auth: { user: env.smtp.user, pass: env.smtp.password }
});

async function sendEmail(to, subject, text) {
  if (!env.smtp.user) {
    console.log(`[email:mock] To: ${to} | Subject: ${subject} | ${text}`);
    return { mock: true };
  }
  try {
    return await transporter.sendMail({ from: env.smtp.user, to, subject, text });
  } catch (err) {
    // Log the real reason instead of failing silently, so a bad
    // SMTP_HOST/PORT/USER/PASSWORD shows up in the server logs.
    console.error(`[email:error] Failed to send to ${to}:`, err.message);
    throw err;
  }
}

module.exports = { sendEmail };