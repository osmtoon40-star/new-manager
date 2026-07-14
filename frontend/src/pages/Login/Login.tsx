import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Loader2, LogIn, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Input from '../../components/inputs/Input';
import PasswordInput from '../../components/inputs/PasswordInput';
import AuthPanelIllustration from '../../components/illustrations/AuthPanelIllustration';
import { login, resendVerificationEmail } from '../../services/authService';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isPending, setIsPending] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [blockedBanner, setBlockedBanner] = useState('');

  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (searchParams.get('blocked') === 'true') {
      setBlockedBanner('Your account has been blocked by an administrator. You cannot access the system until your account is reactivated.');
    }
  }, [searchParams]);

  const validate = () => {
    let valid = true;
    if (!email) {
      setEmailError('Please enter your work email.');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Please enter a valid email address.');
      valid = false;
    } else setEmailError('');

    if (!password) {
      setPasswordError('Please enter your password.');
      valid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      valid = false;
    } else setPasswordError('');

    return valid;
  };

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsPending(true);
    const toastId = toast.loading('Signing you in…');
    try {
      const res = await login(email, password);
      console.log('[Login] Login response:', res);
      if (res.success) {
        const token = res.data?.token;
        const user = res.data?.user;
        console.log('[Login] Storing token:', !!token);
        console.log('[Login] Storing user:', user);
        if (token) localStorage.setItem('auth_token', token);
        if (user) localStorage.setItem('registered_employee', JSON.stringify(user));
        toast.success(res.message || 'Signed in', { id: toastId });
        navigate('/dashboard');
      }
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.needsVerification) {
        setUnverifiedEmail(data.email || email);
        toast.error('Please verify your email address before signing in.', { id: toastId });
      } else {
        const msg = data?.message || 'Invalid credentials. Please try again.';
        toast.error(msg, { id: toastId });
      }
    } finally {
      setIsPending(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedEmail || isResending) return;
    setIsResending(true);
    try {
      const res = await resendVerificationEmail(unverifiedEmail);
      toast.success(res.message || 'A new verification code has been sent.');
      navigate(`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to resend verification code.');
    } finally {
      setIsResending(false);
    }
  };

  const emailDirty = email.length > 0;
  const passwordDirty = password.length > 0;

  return (
    <>
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[640px] bg-[rgba(255,255,255,0.96)] backdrop-blur-[18px] rounded-[28px] shadow-[0_8px_32px_rgba(0,0,0,0.12),0_32px_80px_rgba(0,0,0,0.16),0_1px_0_rgba(255,255,255,0.8)_inset] border border-[rgba(203,213,228,0.55)] p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* ── LEFT: Login Form ── */}
      <div className="lg:col-span-8 flex flex-col justify-center gap-5 py-1 sm:px-2">

        {/* Heading */}
        <div className="flex flex-col gap-1.5 border-b border-slate-100/80 pb-3.5 mt-1">
          <h1 className="text-[36px] font-extrabold text-[#0F172A] leading-[1.15] tracking-[-0.02em]">
            Sign In
          </h1>
          <p className="text-[13px] font-normal text-[#4E6380] leading-relaxed">
            Sign in to access your employee records and compliance dashboard.
          </p>
        </div>

        {/* Blocked banner */}
        {blockedBanner && (
          <div className="flex items-start gap-3 px-4 py-3 bg-rose-50 border border-rose-200 rounded-[14px]">
            <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
            <p className="text-[13px] font-medium text-rose-800">{blockedBanner}</p>
          </div>
        )}

        {/* Unverified warning */}
        {unverifiedEmail && (
          <div className="flex flex-col gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-[14px]">
            <p className="text-[13px] font-medium text-amber-800">
              Please verify your email address before signing in.
            </p>
            <button
              type="button"
              disabled={isResending}
              onClick={handleResendVerification}
              className="self-start text-[13px] font-semibold text-blue-600 underline hover:text-blue-700 disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed"
            >
              {isResending ? 'Sending...' : 'Resend Verification Code'}
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

          {/* Work Email */}
          <Input
            id="login-email"
            label="Email Address"
            type="email"
            placeholder="name@company.com"
            required
            icon={<Mail className="h-4 w-4" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={emailError}
            success={!!(emailDirty && !emailError)}
          />

          {/* Password */}
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-semibold text-slate-700 flex items-center gap-0.5 mb-0.5">
              Password <span className="text-red-500 font-bold" aria-hidden="true">*</span>
            </span>
            <PasswordInput
              id="login-password"
              label=""
              placeholder="Enter your password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={passwordError}
              success={!!(passwordDirty && !passwordError)}
              inputProps={{ className: "rounded-lg" }}
            />
            <Link
              to="/forgot-password"
              className="text-[13px] font-semibold text-[#0B2147] underline underline-offset-2 hover:text-blue-700 transition-colors mt-1 self-end"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B2147] [background-image:linear-gradient(to_bottom,rgba(255,255,255,0.08)_0%,transparent_100%)] hover:bg-[#0d2a56] text-[14px] font-semibold text-white shadow-[0_2px_8px_rgba(11,33,71,0.28),0_1px_2px_rgba(11,33,71,0.20)] transition-all duration-200 ease-out hover:-translate-y-[1px] hover:shadow-[0_6px_20px_rgba(11,33,71,0.32),0_2px_6px_rgba(11,33,71,0.18)] active:translate-y-0 active:scale-[0.99] active:shadow-[0_1px_4px_rgba(11,33,71,0.20)] disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none cursor-pointer mt-1"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Sign In
              </>
            )}
          </button>

          {/* Register link */}
          <p className="text-center text-[13px] text-[#4E6380] leading-relaxed">
            Don't have an account?{' '}
            <Link to="/register" className="text-[13px] font-semibold text-[#0B2147] underline underline-offset-2 hover:text-blue-700 transition-colors duration-200">
              Create an account
            </Link>
          </p>
        </form>
      </div>

      {/* ── RIGHT: Intro Panel ── */}
      <div className="lg:col-span-4 rounded-[22px] p-6 lg:p-9 pl-4 lg:pl-6 flex flex-col gap-6 bg-gradient-to-br from-white via-[#f4f8ff] to-[#e8f0fb] border border-[rgba(203,213,228,0.50)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.90),0_4px_16px_rgba(11,33,71,0.07),0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden transition-all duration-250 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.90),0_8px_24px_rgba(11,33,71,0.10),0_1px_3px_rgba(0,0,0,0.06)]">
        <div className="flex flex-col gap-3">
          <h2 className="text-[24px] font-extrabold text-slate-950 leading-[1.2] tracking-[-0.015em]">
            Sign in to your workspace
          </h2>
          <p className="text-[13.5px] font-medium text-[#4E6380] leading-relaxed max-w-[280px]">
            Access your employee dashboard securely.
          </p>
        </div>

        <div className="mt-2 scale-[1.08] origin-bottom">
          <AuthPanelIllustration />
        </div>

      </div>
    </motion.div>
    </>
  );
};

export default Login;
