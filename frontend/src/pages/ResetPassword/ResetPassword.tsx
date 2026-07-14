import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowRight, Mail, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { verifyResetOTP, resetPassword, forgotPassword } from '../../services/authService';
import AuthPanelIllustration from '../../components/illustrations/AuthPanelIllustration';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60;

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const emailParam = searchParams.get('email') || '';

  const [email] = useState(emailParam);
  const [step, setStep] = useState<'otp' | 'password'>('otp');
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [passwordError, setPasswordError] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  useEffect(() => {
    if (step === 'otp') inputRefs.current[0]?.focus();
  }, [step]);

  const handleChange = useCallback((index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }, [otp]);

  const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }, [otp]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    const newOtp = Array(OTP_LENGTH).fill('');
    for (let i = 0; i < paste.length; i++) newOtp[i] = paste[i];
    setOtp(newOtp);
    inputRefs.current[Math.min(paste.length, OTP_LENGTH - 1)]?.focus();
  }, []);

  const otpString = otp.join('');
  const isOtpComplete = otpString.length === OTP_LENGTH;

  const validatePassword = (pw: string) => {
    if (pw.length < 8) return 'Password must contain at least 8 characters.';
    if (!/[A-Z]/.test(pw)) return 'Password must include an uppercase letter.';
    if (!/[a-z]/.test(pw)) return 'Password must include a lowercase letter.';
    if (!/[0-9]/.test(pw)) return 'Password must include a number.';
    if (!/[^A-Za-z0-9]/.test(pw)) return 'Password must include a special character.';
    return '';
  };

  const handleVerifyOTP = async () => {
    if (!isOtpComplete || !email) return;
    setIsPending(true);
    try {
      const res = await verifyResetOTP(email, otpString);
      if (res.success && res.data?.resetToken) {
        setResetToken(res.data.resetToken);
        setStep('password');
        toast.success('Code verified. Please set your new password.');
      } else {
        toast.error(res.message);
        setOtp(Array(OTP_LENGTH).fill(''));
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Invalid verification code.');
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } finally {
      setIsPending(false);
    }
  };

  const handleResetPassword = async () => {
    const pwErr = validatePassword(newPassword);
    if (pwErr) { setPasswordError(pwErr); return; }
    if (newPassword !== confirmPassword) { setPasswordError('Passwords do not match.'); return; }
    setPasswordError('');
    setIsPending(true);
    try {
      const res = await resetPassword(resetToken, newPassword);
      if (res.success) {
        toast.success('Password reset successfully.');
        navigate('/login');
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to reset password.');
    } finally {
      setIsPending(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || !email) return;
    try {
      const res = await forgotPassword(email);
      toast.success(res.message);
      setResendCooldown(RESEND_COOLDOWN);
      if (step === 'otp') {
        setOtp(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to resend code.');
    }
  };

  return (
    <>
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-48 -left-32 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.06)_0%,transparent_65%)] blur-[120px]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.04)_0%,transparent_65%)] blur-[120px]" />
        <div className="absolute -bottom-48 -right-32 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.03)_0%,transparent_65%)] blur-[120px]" />
      </div>
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="w-full max-w-[820px] bg-white rounded-[24px] shadow-[0_2px_8px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.05),0_32px_80px_rgba(37,99,235,0.10)] border border-[rgba(37,99,235,0.08)] p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_2px_8px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.06),0_40px_100px_rgba(37,99,235,0.12)]"
    >
      <div className="lg:col-span-8 flex flex-col justify-center gap-5 py-1 sm:px-2">
        {step === 'otp' ? (
          <>
            <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 mt-1">
              <h1 className="text-[38px] font-extrabold text-[#0F172A] leading-tight tracking-tight">
                Verify Reset Code
              </h1>
              <p className="text-[13px] font-normal text-[#64748B]">
                Enter the 6-digit verification code sent to your email.
              </p>
            </div>

            {email && (
              <div className="flex items-center gap-2 px-4 py-3 bg-blue-50 border border-blue-100 rounded-[14px]">
                <Mail className="h-4 w-4 text-blue-600 shrink-0" />
                <span className="text-[13px] font-medium text-blue-700 truncate">{email}</span>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-[13px] font-semibold text-slate-700">Verification Code</label>
              <div className="flex items-center justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
                {Array.from({ length: OTP_LENGTH }).map((_, i) => (
                  <input
                    key={i}
                    ref={(el) => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={otp[i]}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    autoComplete="one-time-code"
                    className="w-11 h-14 sm:w-14 sm:h-16 text-center text-[24px] font-extrabold text-[#0F172A] rounded-[14px] border border-[rgba(11,33,71,0.25)] bg-white focus:border-[#0B2147] focus:ring-2 focus:ring-[rgba(11,33,71,0.10)] focus:shadow-[0_1px_3px_rgba(11,33,71,0.06)] outline-hidden transition-all"
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={!isOtpComplete || isPending}
              onClick={handleVerifyOTP}
              className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B2147] [background-image:linear-gradient(to_bottom,rgba(255,255,255,0.06),transparent)] hover:bg-[#0B2147]/90 px-8 text-[14px] font-semibold text-white shadow-[0_1px_3px_rgba(11,33,71,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(11,33,71,0.15),0_1px_3px_rgba(11,33,71,0.10)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-400 cursor-pointer"
            >
              {isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Verifying...</>
              ) : (
                <><span>Verify Code</span><ArrowRight className="h-4 w-4" /></>
              )}
            </button>

            <div className="flex flex-col items-center gap-2">
              <p className="text-[13px] text-slate-500">
                Didn't receive the code?{' '}
                <button
                  type="button"
                  disabled={resendCooldown > 0}
                  onClick={handleResend}
                  className="text-[14px] font-semibold text-blue-600 underline hover:text-blue-700 disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed"
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                </button>
              </p>
              <Link to="/login" className="text-[13px] font-semibold text-blue-600 underline hover:text-blue-700">
                Back to Sign In
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 mt-1">
              <h1 className="text-[38px] font-extrabold text-[#0F172A] leading-tight tracking-tight">
                Set New Password
              </h1>
              <p className="text-[13px] font-normal text-[#64748B]">
                Create a strong password for your account.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-0.5">
                <label className="text-[13px] font-semibold text-slate-700 flex items-center gap-0.5">
                  New Password <span className="font-bold text-red-500">*</span>
                </label>
                <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setPasswordError(''); }}
                      placeholder="Enter new password"
                      className="block w-full rounded-[16px] border text-[13px] font-medium transition-all outline-hidden h-[44px] pl-[18px] pr-[44px] border-[rgba(11,33,71,0.25)] text-slate-900 bg-white hover:border-[rgba(11,33,71,0.45)] focus:border-[#0B2147] focus:ring-2 focus:ring-[rgba(11,33,71,0.10)] focus:shadow-[0_1px_3px_rgba(11,33,71,0.06)] placeholder:text-[13px] placeholder:font-normal placeholder:text-[#94A3B8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-[18px] flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-0.5">
                <label className="text-[13px] font-semibold text-slate-700 flex items-center gap-0.5">
                  Confirm Password <span className="font-bold text-red-500">*</span>
                </label>
                <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setPasswordError(''); }}
                      placeholder="Confirm new password"
                      className="block w-full rounded-[16px] border text-[13px] font-medium transition-all outline-hidden h-[44px] pl-[18px] pr-[44px] border-[rgba(11,33,71,0.25)] text-slate-900 bg-white hover:border-[rgba(11,33,71,0.45)] focus:border-[#0B2147] focus:ring-2 focus:ring-[rgba(11,33,71,0.10)] focus:shadow-[0_1px_3px_rgba(11,33,71,0.06)] placeholder:text-[13px] placeholder:font-normal placeholder:text-[#94A3B8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute inset-y-0 right-0 pr-[18px] flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {passwordError && (
                <p className="text-[12px] font-medium text-red-500" role="alert">{passwordError}</p>
              )}
            </div>

            <button
              type="button"
              disabled={!newPassword || !confirmPassword || isPending}
              onClick={handleResetPassword}
              className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B2147] [background-image:linear-gradient(to_bottom,rgba(255,255,255,0.06),transparent)] hover:bg-[#0B2147]/90 px-8 text-[14px] font-semibold text-white shadow-[0_1px_3px_rgba(11,33,71,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(11,33,71,0.15),0_1px_3px_rgba(11,33,71,0.10)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-400 cursor-pointer"
            >
              {isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Resetting...</>
              ) : (
                <><span>Reset Password</span><ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </>
        )}
      </div>

      <div className="lg:col-span-4 rounded-[20px] p-6 lg:p-9 flex flex-col gap-6 bg-gradient-to-br from-[#eef4fe] via-[#f3f8ff] to-[#e6effa] border border-[rgba(37,99,235,0.06)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_4px_12px_rgba(37,99,235,0.06),0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden transition-all duration-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_16px_rgba(37,99,235,0.08),0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-4">
          <h2 className="text-[38px] font-extrabold text-slate-950 leading-tight">
            {step === 'otp' ? 'Verify Code' : 'New Password'}
          </h2>
          <p className="text-[15px] font-medium text-slate-600 max-w-[320px]">
            {step === 'otp'
              ? 'Enter the 6-digit code from your email to proceed with resetting your password.'
              : 'Your new password must be at least 8 characters with uppercase, lowercase, number, and special character.'}
          </p>
        </div>
        <div className="mt-2">
          <AuthPanelIllustration />
        </div>
      </div>
    </motion.div>
    </>
  );
};

export default ResetPassword;
