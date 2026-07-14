const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/auth.controller');
const { upload } = require('../middleware/upload.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/register', upload.single('profilePicture'), register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.get('/me', protect, me);

// Email verification
router.post('/verify-email', verifyEmailOTP);
router.post('/resend-otp', resendEmailOTP);
router.post('/resend-verification', resendVerificationEmail);

// Password reset
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-otp', verifyResetOTP);
router.post('/reset-password', resetPassword);

// Admin: User Management
router.get('/users', protect, authorize('super-admin'), getUsers);
router.patch('/users/:id/block', protect, authorize('super-admin'), blockUser);
router.patch('/users/:id/unblock', protect, authorize('super-admin'), unblockUser);

// Admin: Promote user to super-admin (super-admin only)
router.post('/promote', protect, authorize('super-admin'), promoteToSuperAdmin);

module.exports = router;