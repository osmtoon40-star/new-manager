import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowRight, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { forgotPassword } from '../../services/authService';
import Input from '../../components/inputs/Input';
import AuthPanelIllustration from '../../components/illustrations/AuthPanelIllustration';

export const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!email.trim()) {
      setError('Please enter your email address.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsPending(true);
    try {
      const res = await forgotPassword(email.trim());
      toast.success(res.message);
      navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Something went wrong. Please try again.';
      toast.error(msg);
    } finally {
      setIsPending(false);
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
        <div className="flex flex-col gap-1 border-b border-slate-100 pb-5 mt-1">
          <h1 className="text-[38px] font-extrabold text-[#0F172A] leading-tight tracking-tight">
            Forgot Password
          </h1>
          <p className="text-[13px] font-normal text-[#64748B]">
            Enter your registered email address. We'll send you a verification code to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="name@company.com"
            required
            icon={<Mail className="h-4 w-4" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
            success={!!(email && !error)}
          />

          <button
            type="submit"
            disabled={isPending}
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B2147] hover:bg-[#0B2147]/90 px-8 text-[14px] font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-400 cursor-pointer"
          >
            {isPending ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>
            ) : (
              <><span>Send Reset Code</span><ArrowRight className="h-4 w-4" /></>
            )}
          </button>

          <p className="text-center text-[13px] text-slate-500">
            Remember your password?{' '}
            <Link to="/login" className="text-[14px] font-semibold text-blue-600 underline hover:text-blue-700">
              Sign In
            </Link>
          </p>
        </form>
      </div>

      <div className="lg:col-span-4 rounded-[18px] p-6 lg:p-8 flex flex-col gap-6 bg-gradient-to-br from-white via-slate-50 to-slate-100 border border-slate-200/60 overflow-hidden">
        <div className="flex flex-col gap-4">
          <h2 className="text-[38px] font-extrabold text-slate-950 leading-tight">
            Reset Password
          </h2>
          <p className="text-[15px] font-medium text-slate-600 max-w-[320px]">
            We'll send a 6-digit verification code to your registered email to reset your password.
          </p>
        </div>
        <div className="mt-2">
          <AuthPanelIllustration />
        </div>
      </div>
    </motion.div>
  );
};

export default ForgotPassword;
