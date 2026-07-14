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
      {/* Background accents */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 -left-20 w-[700px] h-[700px] bg-[radial-gradient(ellipse_at_center,rgba(11,33,71,0.04)_0%,transparent_65%)] blur-3xl" />
        <div className="absolute -bottom-40 -right-20 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,rgba(14,140,235,0.025)_0%,transparent_65%)] blur-3xl" />
        <div className="absolute top-1/2 right-0 translate-y-[-50%] w-[500px] h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(11,33,71,0.02)_0%,transparent_65%)] blur-3xl" />
      </div>

    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="w-full max-w-[640px] bg-white rounded-[22px] shadow-[0_1px_3px_rgba(11,33,71,0.04),0_4px_12px_rgba(11,33,71,0.06),0_20px_40px_-12px_rgba(11,33,71,0.10)] border border-[rgba(11,33,71,0.04)] p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_1px_3px_rgba(11,33,71,0.04),0_6px_16px_rgba(11,33,71,0.08),0_30px_50px_-12px_rgba(11,33,71,0.14)]"
    >
      {/* ── LEFT: Login Form ── */}
      <div className="lg:col-span-8 flex flex-col justify-center gap-5 py-1 sm:px-2">

        {/* Heading */}
        <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 mt-1">
          <h1 className="text-[38px] font-extrabold text-[#0F172A] leading-tight tracking-tight">
            Sign In
          </h1>
          <p className="text-[13px] font-normal text-[#64748B]">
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
              className="text-[13px] font-semibold text-blue-600 underline hover:text-blue-700 transition-colors mt-1 self-end"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B2147] hover:bg-[#0B2147]/90 text-[14px] font-semibold text-white shadow-[0_1px_3px_rgba(11,33,71,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(11,33,71,0.15),0_1px_3px_rgba(11,33,71,0.10)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-400 cursor-pointer mt-1"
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
          <p className="text-center text-[13px] text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-[14px] font-semibold text-blue-600 underline hover:text-blue-700">
              Create an account
            </Link>
          </p>
        </form>
      </div>

      {/* ── RIGHT: Intro Panel ── */}
      <div className="lg:col-span-4 rounded-[18px] p-6 lg:p-8 pl-4 lg:pl-5 flex flex-col gap-6 bg-gradient-to-br from-[#f0f7ff] via-[#f3f8ff] to-[#e8f2fc] border border-[rgba(11,33,71,0.04)] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_4px_12px_rgba(11,33,71,0.06)] overflow-hidden transition-all duration-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_6px_16px_rgba(11,33,71,0.08)]">
        <div className="flex flex-col gap-4">
          <h2 className="text-[26px] font-extrabold text-slate-950 leading-tight">
            Sign in to your workspace
          </h2>
          <p className="text-[14px] font-medium text-slate-600 max-w-[320px]">
            Access your employee dashboard securely.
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

export default Login;
