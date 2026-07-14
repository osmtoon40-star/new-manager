require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT, 10),
  secure: false,
  requireTLS: true,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

transporter.sendMail({
  from: '"Employee Manager" <' + process.env.SMTP_FROM + '>',
  to: 'osmtoon40@gmail.com',
  subject: 'Test email from Employee Manager',
  html: '<p>This is a test email to verify SMTP is working.</p>'
}).then(info => {
  console.log('Email sent successfully!');
  console.log('Message ID:', info.messageId);
  console.log('Response:', info.response);
}).catch(err => {
  console.error('Email send FAILED:');
  console.error('Message:', err.message);
  console.error('Code:', err.code);
  console.error('Response:', err.response);
  console.error('Stack:', err.stack);
});