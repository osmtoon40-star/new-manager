const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { registerSchema, loginSchema } = require('../validations/auth.validation');
const { uploadStream, destroy } = require('../services/cloudinary.service');
const { success, error } = require('../utils/response.util');
const { generateOTP, hashOTP, verifyOTP, isOTPExpired, getExpiryDate, MAX_ATTEMPTS } = require('../utils/otp.util');
const { sendVerificationOTP, sendPasswordResetOTP } = require('../services/email.service');

const findUserByEmail = async (email) => {
  return User.findOne({ workEmail: { $regex: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } });
};

const generateToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const register = async (req, res, next) => {
  try {
    const { error: valErr } = registerSchema.validate(req.body);
    if (valErr) {
      console.error('[auth.register] validation failed:', valErr.message);
      return res.status(400).json({ success: false, message: valErr.message });
    }

    const { workEmail, password } = req.body;
    const existing = await findUserByEmail(workEmail);
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    let publicId, secureUrl = '';
    if (req.file && req.file.buffer) {
      try {
        const result = await uploadStream(req.file.buffer, 'profiles');
        publicId = result.public_id;
        secureUrl = result.secure_url;
      } catch (uploadErr) {
        console.error('[auth.register] Profile upload failed, continuing without image:', uploadErr.message);
      }
    }

    const hashed = await bcrypt.hash(password, 12);

    const user = await User.create({
      ...req.body,
      password: hashed,
      profileImageUrl: secureUrl,
      cloudinaryPublicId: publicId,
      isVerified: false,
      role: 'member',
      status: 'active',
    });

    // Save user first, then generate and send OTP
    const otp = generateOTP();
    const hashedOtp = await hashOTP(otp);
    user.emailVerificationOTP = hashedOtp;
    user.emailVerificationOTPExpires = getExpiryDate();
    user.emailVerificationAttempts = 0;
    await user.save();

    try {
      console.log('[auth.register] Attempting to send OTP email to:', user.workEmail);
      await sendVerificationOTP(user.workEmail, otp);
      console.log('[auth.register] OTP email sent successfully');
    } catch (emailErr) {
      console.error('[auth.register] Failed to send OTP email:', emailErr.message);
      console.error('[auth.register] Full SMTP error:', emailErr);
      return res.status(500).json({ success: false, message: 'Registration succeeded but failed to send verification email. Please request a new OTP.' });
    }

    const token = generateToken(user);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    const userData = await User.findById(user._id).select('-password -emailVerificationOTP -emailVerificationOTPExpires -emailVerificationAttempts -passwordResetOTP -passwordResetOTPExpires -passwordResetAttempts');
    return success(res, 'Registration successful. Please verify your email.', {
      user: userData,
      token,
    });
  } catch (err) {
    console.error('[auth.register] error:', err && (err.stack || err));
    const message = err.code === 11000 ? 'An account with this email already exists.' : 'Registration failed. Please try again.';
    return res.status(500).json({ success: false, message });
  }
};

const login = async (req, res, next) => {
  try {
    const { error: valErr } = loginSchema.validate(req.body);
    if (valErr) {
      console.error('[auth.login] validation error:', valErr.message);
      return res.status(400).json({ success: false, message: valErr.message });
    }

    const { workEmail, password } = req.body;
    const user = await findUserByEmail(workEmail);

    if (!user) {
      console.error('[auth.login] User not found for email:', workEmail);
      return res.status(400).json({ success: false, message: 'Invalid credentials.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      console.error('[auth.login] Password mismatch for user:', user.workEmail);
      return res.status(400).json({ success: false, message: 'Invalid credentials.' });
    }

    if (user.status === 'blocked') {
      console.error('[auth.login] Blocked user attempted login:', user.workEmail);
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked by an administrator. Please contact your administrator.',
        blocked: true,
      });
    }

    if (!user.isVerified) {
      console.error('[auth.login] Unverified user attempted login:', user.workEmail);
      return res.status(403).json({
        success: false,
        message: 'Please verify your email address before signing in.',
        needsVerification: true,
        email: user.workEmail,
      });
    }

    const token = generateToken(user);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    const userData = await User.findById(user._id).select('-password -emailVerificationOTP -emailVerificationOTPExpires -emailVerificationAttempts -passwordResetOTP -passwordResetOTPExpires -passwordResetAttempts');
    console.log('[auth.login] Successful login for:', user.workEmail, 'role:', user.role);
    return success(res, 'Login successful', { user: userData, token });
  } catch (err) {
    console.error('[auth.login] Unexpected error:', err);
    return res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

const logout = async (req, res) => {
  res.clearCookie('token');
  return success(res, 'Logged out');
};

const me = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  return success(res, 'User fetched', { user });
};

// ─── Email Verification ───────────────────────────────────────────────

const verifyEmailOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ success: false, message: 'Email and verification code are required.' });

    const user = await findUserByEmail(email);
    if (!user) return res.status(400).json({ success: false, message: 'Invalid verification code.' });
    if (user.isVerified) return res.status(400).json({ success: false, message: 'Email is already verified.' });

    if (user.emailVerificationAttempts >= MAX_ATTEMPTS) {
      return res.status(429).json({ success: false, message: 'Too many attempts. Please request a new verification code.' });
    }

    if (!user.emailVerificationOTP || !user.emailVerificationOTPExpires) {
      return res.status(400).json({ success: false, message: 'No verification code found. Please request a new one.' });
    }

    if (isOTPExpired(user.emailVerificationOTPExpires)) {
      return res.status(400).json({ success: false, message: 'Verification code has expired.' });
    }

    const isValid = await verifyOTP(otp, user.emailVerificationOTP);
    if (!isValid) {
      user.emailVerificationAttempts = (user.emailVerificationAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({ success: false, message: 'Invalid verification code.' });
    }

    user.isVerified = true;
    user.emailVerificationOTP = undefined;
    user.emailVerificationOTPExpires = undefined;
    user.emailVerificationAttempts = 0;
    await user.save();

    const token = generateToken(user);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });

    const userData = await User.findById(user._id).select('-password -emailVerificationOTP -emailVerificationOTPExpires -emailVerificationAttempts -passwordResetOTP -passwordResetOTPExpires -passwordResetAttempts');
    return success(res, 'Email verified successfully.', {
      user: userData,
      token,
    });
  } catch (err) {
    console.error('[verifyEmailOTP] error:', err);
    return res.status(500).json({ success: false, message: 'Verification failed. Please try again.' });
  }
};

const resendEmailOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });

    const user = await findUserByEmail(email);
    if (!user) return res.status(200).json({ success: true, message: 'If an account exists, a verification code has been sent.' });
    if (user.isVerified) return res.status(400).json({ success: false, message: 'Email is already verified.' });

    const otp = generateOTP();
    const hashedOtp = await hashOTP(otp);
    user.emailVerificationOTP = hashedOtp;
    user.emailVerificationOTPExpires = getExpiryDate();
    user.emailVerificationAttempts = 0;
    await user.save();

    try {
      await sendVerificationOTP(user.workEmail, otp);
    } catch (emailErr) {
      console.error('[resendEmailOTP] Failed to send OTP email:', emailErr.message);
      console.error('[resendEmailOTP] Full SMTP error:', emailErr);
      return res.status(500).json({ success: false, message: 'Failed to send verification email. Please try again.' });
    }

    return success(res, 'A new verification code has been sent.');
  } catch (err) {
    console.error('[resendEmailOTP] error:', err);
    return res.status(500).json({ success: false, message: 'Failed to resend verification code. Please try again.' });
  }
};

const resendVerificationEmail = async (req, res) => {
  return resendEmailOTP(req, res);
};

// ─── Forgot Password ─────────────────────────────────────────────────

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });

    const user = await findUserByEmail(email);
    if (!user) {
      console.error('[forgotPassword] User not found for email:', email);
      return success(res, 'If an account exists with this email, a verification code has been sent.');
    }

    const otp = generateOTP();
    const hashedOtp = await hashOTP(otp);
    user.passwordResetOTP = hashedOtp;
    user.passwordResetOTPExpires = getExpiryDate();
    user.passwordResetAttempts = 0;
    await user.save();

    try {
      console.log('[forgotPassword] Sending reset OTP to:', user.workEmail);
      await sendPasswordResetOTP(user.workEmail, otp);
      console.log('[forgotPassword] Reset OTP sent successfully to:', user.workEmail);
    } catch (emailErr) {
      console.error('[forgotPassword] SMTP error:', emailErr.message);
      console.error('[forgotPassword] Full SMTP error:', emailErr);
      return res.status(500).json({ success: false, message: 'Failed to send verification email. Please try again.' });
    }

    return success(res, 'If an account exists with this email, a verification code has been sent.');
  } catch (err) {
    console.error('[forgotPassword] Unexpected error:', err);
    return res.status(500).json({ success: false, message: 'Password reset request failed. Please try again.' });
  }
};

const verifyResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ success: false, message: 'Email and verification code are required.' });

    const user = await findUserByEmail(email);
    if (!user) return res.status(400).json({ success: false, message: 'Invalid verification code.' });

    if (user.passwordResetAttempts >= MAX_ATTEMPTS) {
      return res.status(429).json({ success: false, message: 'Too many attempts. Please request a new code.' });
    }

    if (!user.passwordResetOTP || !user.passwordResetOTPExpires) {
      return res.status(400).json({ success: false, message: 'No verification code found. Please request a new one.' });
    }

    if (isOTPExpired(user.passwordResetOTPExpires)) {
      return res.status(400).json({ success: false, message: 'Verification code has expired.' });
    }

    const isValid = await verifyOTP(otp, user.passwordResetOTP);
    if (!isValid) {
      user.passwordResetAttempts = (user.passwordResetAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({ success: false, message: 'Invalid verification code.' });
    }

    const resetToken = jwt.sign(
      { id: user._id, purpose: 'password-reset' },
      process.env.JWT_SECRET,
      { expiresIn: '10m' }
    );

    return success(res, 'Verification code is valid.', { resetToken });
  } catch (err) {
    console.error('[verifyResetOTP] error:', err);
    return res.status(500).json({ success: false, message: 'OTP verification failed. Please try again.' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { resetToken, password } = req.body;
    if (!resetToken || !password) {
      return res.status(400).json({ success: false, message: 'Reset token and new password are required.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    if (decoded.purpose !== 'password-reset') {
      return res.status(400).json({ success: false, message: 'Invalid reset token.' });
    }

    const user = await User.findById(decoded.id);
    if (!user) return res.status(400).json({ success: false, message: 'User not found.' });

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character.',
      });
    }

    const hashed = await bcrypt.hash(password, 12);
    user.password = hashed;
    user.passwordResetOTP = undefined;
    user.passwordResetOTPExpires = undefined;
    user.passwordResetAttempts = 0;
    await user.save();

    return success(res, 'Password reset successfully.');
  } catch (err) {
    console.error('[resetPassword] error:', err);
    return res.status(500).json({ success: false, message: 'Password reset failed. Please try again.' });
  }
};

// ─── Admin: User Management ────────────────────────────────────────────

const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password -emailVerificationOTP -emailVerificationOTPExpires -emailVerificationAttempts -passwordResetOTP -passwordResetOTPExpires -passwordResetAttempts').sort({ createdAt: -1 });
    return success(res, 'Users fetched', { users });
  } catch (err) {
    console.error('[getUsers] error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

const blockUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'super-admin') return res.status(403).json({ success: false, message: 'Cannot block a super-admin.' });
    user.status = 'blocked';
    await user.save();

    const io = req.app.get('io');
    if (io) {
      io.to(user._id.toString()).emit('blocked', { message: 'Your account has been blocked by an administrator.' });
    }

    return success(res, 'User blocked successfully.', { user: { _id: user._id, status: user.status } });
  } catch (err) {
    console.error('[blockUser] error:', err);
    return res.status(500).json({ success: false, message: 'Failed to block user.' });
  }
};

const unblockUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    user.status = 'active';
    await user.save();

    return success(res, 'User unblocked successfully.', { user: { _id: user._id, status: user.status } });
  } catch (err) {
    console.error('[unblockUser] error:', err);
    return res.status(500).json({ success: false, message: 'Failed to unblock user.' });
  }
};

// ─── Admin: Promote to Super Admin ────────────────────────────────────

const promoteToSuperAdmin = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });
    const user = await findUserByEmail(email);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'super-admin') return res.status(400).json({ success: false, message: 'User is already a super-admin.' });
    user.role = 'super-admin';
    user.status = 'active';
    await user.save();
    return success(res, `User ${email} promoted to super-admin successfully.`);
  } catch (err) {
    console.error('[promoteToSuperAdmin] error:', err);
    return res.status(500).json({ success: false, message: 'Failed to promote user.' });
  }
};

module.exports = {
  register,
  login,
  logout,
  me,
  verifyEmailOTP,
  resendEmailOTP,
  resendVerificationEmail,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
  getUsers,
  blockUser,
  unblockUser,
  promoteToSuperAdmin,
};