const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    middleName: { type: String, trim: true },
    lastName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['Male', 'Female', 'Other', 'Prefer Not to Say'], default: 'Male' },
    nationality: { type: String },
    personalEmail: { type: String, lowercase: true, trim: true },
    workEmail: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phoneNumber: { type: String, trim: true },
    address: { type: String },
    country: { type: String },
    state: { type: String },
    postalCode: { type: String },
    password: { type: String, required: true },
    profileImageUrl: { type: String },
    cloudinaryPublicId: { type: String },

    role: { type: String, enum: ['super-admin', 'member'], default: 'member' },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },

    // Email verification
    isVerified: { type: Boolean, default: false },
    emailVerificationOTP: { type: String },
    emailVerificationOTPExpires: { type: Date },
    emailVerificationAttempts: { type: Number, default: 0 },

    // Password reset
    passwordResetOTP: { type: String },
    passwordResetOTPExpires: { type: Date },
    passwordResetAttempts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
