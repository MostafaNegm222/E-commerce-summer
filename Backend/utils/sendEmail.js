const nodemailer = require("nodemailer");

const port = Number(process.env.SMTP_PORT || 587);

// SMTP transport for the account in USER_EMAIL / USER_PASS.
// Host and port can be overridden from the environment so the account can be
// switched without touching code.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port,
  secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
  auth: {
    user: process.env.USER_EMAIL,
    pass: process.env.USER_PASS,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

// Sends the message and lets the failure reach the caller. Swallowing the
// error here is what made a failed OTP send look like a successful signup.
async function sendEmail(to, subject, html, text = "") {
  if (!process.env.USER_EMAIL || !process.env.USER_PASS) {
    throw new Error("Mail credentials are missing (USER_EMAIL / USER_PASS)");
  }
  const info = await transporter.sendMail({
    from: process.env.USER_EMAIL,
    to,
    subject,
    text,
    html,
  });
  console.log(`Email sent to ${to}: ${info.messageId} ${info.response || ""}`.trim());
  return info;
}

module.exports = sendEmail;
