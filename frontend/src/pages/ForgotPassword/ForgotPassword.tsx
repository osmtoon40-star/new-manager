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
    <>
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-48 -left-32 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.10)_0%,transparent_65%)] blur-[120px]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.07)_0%,transparent_65%)] blur-[120px]" />
        <div className="absolute -bottom-48 -right-32 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.05)_0%,transparent_65%)] blur-[120px]" />
      </div>
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="w-full max-w-[820px] bg-white rounded-[24px] shadow-[0_2px_8px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.05),0_32px_80px_rgba(37,99,235,0.10)] border border-[rgba(37,99,235,0.08)] p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_2px_8px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.06),0_40px_100px_rgba(37,99,235,0.12)]"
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
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B2147] [background-image:linear-gradient(to_bottom,rgba(255,255,255,0.06),transparent)] hover:bg-[#0B2147]/90 px-8 text-[14px] font-semibold text-white shadow-[0_1px_3px_rgba(11,33,71,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(11,33,71,0.15),0_1px_3px_rgba(11,33,71,0.10)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-400 cursor-pointer"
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

      <div className="lg:col-span-4 rounded-[20px] p-6 lg:p-9 flex flex-col gap-6 bg-gradient-to-br from-[#eef4fe] via-[#f3f8ff] to-[#e6effa] border border-[rgba(37,99,235,0.06)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_4px_12px_rgba(37,99,235,0.06),0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden transition-all duration-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_16px_rgba(37,99,235,0.08),0_1px_3px_rgba(15,23,42,0.04)]">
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
    </>
  );
};

export default ForgotPassword;
