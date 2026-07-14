const nodemailer = require('nodemailer');

const createTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    console.warn('SMTP credentials not fully configured. Email sending will be disabled.');
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: parseInt(SMTP_PORT, 10),
    secure: parseInt(SMTP_PORT, 10) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();
  if (!transporter) {
    throw new Error('Email service is not configured. Please set SMTP credentials.');
  }

  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  try {
    console.log('[Email Service] Attempting to send email to:', to);
    console.log('[Email Service] Using SMTP:', process.env.SMTP_HOST, ':', process.env.SMTP_PORT, 'User:', process.env.SMTP_USER);
    const info = await transporter.sendMail({ from: `"Employee Manager" <${from}>`, to, subject, html });
    console.log('[Email Service] Email sent successfully to', to, ':', info.messageId);
    console.log('[Email Service] Response:', info.response);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error('[Email Service] Failed to send email:', err.message);
    console.error('[Email Service] Full error:', err);
    throw new Error('Failed to send verification email. Please try again later.');
  }
};

const sendVerificationOTP = async (email, otp) => {
  const subject = 'Verify Your Email Address';
  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="font-size: 24px; font-weight: 800; color: #0F172A; margin: 0; letter-spacing: -0.02em;">Employee Manager</h1>
      </div>
      <h2 style="font-size: 18px; font-weight: 700; color: #0F172A; margin: 0 0 8px 0;">Verify Your Email Address</h2>
      <p style="font-size: 14px; color: #64748B; margin: 0 0 24px 0; line-height: 1.5;">
        Use the verification code below to complete your registration. This code expires in 10 minutes.
      </p>
      <div style="text-align: center; margin: 24px 0; padding: 16px; background: #F8FAFC; border-radius: 12px; border: 1px solid #e2e8f0;">
        <span style="font-size: 36px; font-weight: 800; color: #0B2147; letter-spacing: 8px;">${otp}</span>
      </div>
      <p style="font-size: 12px; color: #94A3B8; margin: 16px 0 0 0; text-align: center;">
        If you did not create an account, please ignore this email.
      </p>
    </div>
  `;
  return sendEmail({ to: email, subject, html });
};

const sendPasswordResetOTP = async (email, otp) => {
  const subject = 'Reset Your Password';
  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="font-size: 24px; font-weight: 800; color: #0F172A; margin: 0; letter-spacing: -0.02em;">Employee Manager</h1>
      </div>
      <h2 style="font-size: 18px; font-weight: 700; color: #0F172A; margin: 0 0 8px 0;">Reset Your Password</h2>
      <p style="font-size: 14px; color: #64748B; margin: 0 0 24px 0; line-height: 1.5;">
        Use the verification code below to reset your password. This code expires in 10 minutes.
      </p>
      <div style="text-align: center; margin: 24px 0; padding: 16px; background: #F8FAFC; border-radius: 12px; border: 1px solid #e2e8f0;">
        <span style="font-size: 36px; font-weight: 800; color: #0B2147; letter-spacing: 8px;">${otp}</span>
      </div>
      <p style="font-size: 12px; color: #94A3B8; margin: 16px 0 0 0; text-align: center;">
        If you did not request a password reset, please ignore this email.
      </p>
    </div>
  `;
  return sendEmail({ to: email, subject, html });
};

module.exports = { sendVerificationOTP, sendPasswordResetOTP };
