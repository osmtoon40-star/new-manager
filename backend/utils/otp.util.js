const bcrypt = require('bcrypt');
const crypto = require('crypto');

const OTP_LENGTH = 6;
const OTP_EXPIRY_MINUTES = 10;
const MAX_ATTEMPTS = 5;

const generateOTP = () => {
  const otp = crypto.randomInt(100000, 999999).toString();
  return otp;
};

const hashOTP = async (otp) => {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(otp, salt);
};

const verifyOTP = async (plainOTP, hashedOTP) => {
  if (!plainOTP || !hashedOTP) return false;
  return bcrypt.compare(plainOTP, hashedOTP);
};

const isOTPExpired = (expiresAt) => {
  return new Date() > new Date(expiresAt);
};

const getExpiryDate = () => {
  return new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
};

module.exports = {
  generateOTP,
  hashOTP,
  verifyOTP,
  isOTPExpired,
  getExpiryDate,
  OTP_LENGTH,
  OTP_EXPIRY_MINUTES,
  MAX_ATTEMPTS,
};
