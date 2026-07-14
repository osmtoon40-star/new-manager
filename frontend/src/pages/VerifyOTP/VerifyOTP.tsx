import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowRight, Mail, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { verifyEmailOTP, resendEmailOTP } from '../../services/authService';
import AuthPanelIllustration from '../../components/illustrations/AuthPanelIllustration';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60;
const OTP_EXPIRY_SECONDS = 120;

const formatTimer = (seconds: number) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export const VerifyOTP: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const emailParam = searchParams.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [isPending, setIsPending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpTimer, setOtpTimer] = useState(OTP_EXPIRY_SECONDS);
  const [otpExpired, setOtpExpired] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('verify_email');
    if (!email && stored) setEmail(stored);
  }, [email]);

  useEffect(() => {
    if (email) localStorage.setItem('verify_email', email);
  }, [email]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  useEffect(() => {
    if (otpTimer <= 0) {
      setOtpExpired(true);
      return;
    }
    const timer = setTimeout(() => setOtpTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [otpTimer]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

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
    for (let i = 0; i < paste.length; i++) {
      newOtp[i] = paste[i];
    }
    setOtp(newOtp);
    const focusIndex = Math.min(paste.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  }, []);

  const otpString = otp.join('');
  const isComplete = otpString.length === OTP_LENGTH;
  const isVerifyDisabled = !isComplete || isPending || otpExpired;

  const resetTimerAndOtp = () => {
    setOtpTimer(OTP_EXPIRY_SECONDS);
    setOtpExpired(false);
  };

const handleVerify = async () => {
    if (!isComplete || !email || otpExpired) return;
    setIsPending(true);
    try {
      const res = await verifyEmailOTP(email, otpString);
      if (res.success) {
        const token = res.data?.token;
        const user = res.data?.user;
        if (token) localStorage.setItem('auth_token', token);
        if (user) localStorage.setItem('registered_employee', JSON.stringify(user));
        localStorage.removeItem('verify_email');
        toast.success(res.message);
        navigate('/dashboard');
      } else {
        toast.error(res.message);
        setOtp(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Invalid verification code.';
      toast.error(msg);
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } finally {
      setIsPending(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || !email) return;
    try {
      const res = await resendEmailOTP(email);
      toast.success(res.message || 'A new verification code has been sent.');
      setResendCooldown(RESEND_COOLDOWN);
      resetTimerAndOtp();
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to resend code.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="w-full max-w-[820px] bg-white rounded-[22px] shadow-[0_8px_32px_rgb(0,0,0,0.08)] border border-slate-100 p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
    >
      <div className="lg:col-span-8 flex flex-col justify-center gap-5 py-1 sm:px-2">
        <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 mt-1">
          <h1 className="text-[38px] font-extrabold text-[#0F172A] leading-tight tracking-tight">
            Verify Your Email
          </h1>
          <p className="text-[13px] font-normal text-[#64748B]">
            We've sent a 6-digit verification code to your email address.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          {email && (
            <div className="flex items-center gap-2 px-4 py-3 bg-blue-50 border border-blue-100 rounded-[14px]">
              <Mail className="h-4 w-4 text-blue-600 shrink-0" />
              <span className="text-[13px] font-medium text-blue-700 truncate">{email}</span>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-semibold text-slate-700">
              Verification Code
            </label>
            <div
              className="flex items-center justify-center gap-2 sm:gap-3"
              onPaste={handlePaste}
            >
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
                  className="w-11 h-14 sm:w-14 sm:h-16 text-center text-[24px] font-extrabold text-[#0F172A] rounded-[14px] border border-[#CBD5E1] bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-hidden transition-all"
                />
              ))}
            </div>
          </div>

          {otpExpired ? (
            <div className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 border border-rose-200 rounded-xl">
              <Clock className="h-4 w-4 text-rose-500 shrink-0" />
              <span className="text-[13px] font-semibold text-rose-700">Verification code has expired.</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl">
              <Clock className="h-4 w-4 text-slate-500 shrink-0" />
              <span className="text-[13px] font-semibold text-slate-600">
                OTP expires in <span className="text-[#0B2147] font-extrabold tabular-nums">{formatTimer(otpTimer)}</span>
              </span>
            </div>
          )}

          <button
            type="button"
            disabled={isVerifyDisabled}
            onClick={handleVerify}
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B2147] hover:bg-[#0B2147]/90 px-8 text-[14px] font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-400 cursor-pointer"
          >
            {isPending ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Verifying...</>
            ) : (
              <><span>Verify</span><ArrowRight className="h-4 w-4" /></>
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
            <Link
              to="/login"
              className="text-[13px] font-semibold text-blue-600 underline hover:text-blue-700"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 rounded-[18px] p-6 lg:p-8 flex flex-col gap-6 bg-gradient-to-br from-white via-slate-50 to-slate-100 border border-slate-200/60 overflow-hidden">
        <div className="flex flex-col gap-4 pr-2">
          <h2 className="text-[30px] lg:text-[32px] font-extrabold text-slate-950 leading-tight tracking-tight">
            Email Verification
          </h2>
          <p className="text-[15px] font-medium text-slate-600 max-w-[320px]">
            Enter the 6-digit code sent to your email to activate your account.
          </p>
        </div>
        <div className="mt-2">
          <AuthPanelIllustration />
        </div>
      </div>
    </motion.div>
  );
};

export default VerifyOTP;
