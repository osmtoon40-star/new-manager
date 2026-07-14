import React, { useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface PasswordInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  success?: boolean;
  required?: boolean;
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ label, error, success, required, className = '', id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    const inputId = id || `password-${label.replace(/\s+/g, '-').toLowerCase()}`;
    const errorId = `${inputId}-error`;

    return (
      <div className="w-full flex flex-col gap-0.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="text-[13px] font-semibold text-slate-700 flex items-center gap-0.5"
          >
            {label}
            {required && <span className="text-red-500 font-bold" aria-hidden="true">*</span>}
          </label>
        ) : null}

        <div className="relative rounded-lg">
          <div className="absolute inset-y-0 left-0 pl-[18px] flex items-center pointer-events-none text-slate-400">
            <Lock className="h-4 w-4" />
          </div>

          <input
            ref={ref}
            id={inputId}
            type={showPassword ? 'text' : 'password'}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : undefined}
            className={`
              block w-full rounded-lg border text-[13px] font-medium transition-all duration-200 ease-out outline-hidden
              h-[44px] pl-[44px] pr-[44px]
              placeholder:text-[13px] placeholder:font-normal placeholder:text-[#94A3B8]
              ${error
                ? 'border-red-400 text-red-900 bg-white focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.10)]'
                : success
                  ? 'border-emerald-400 text-slate-900 bg-white focus:border-emerald-500 focus:shadow-[0_0_0_3px_rgba(16,185,129,0.10)]'
                  : 'border-[#D6E0EE] text-slate-900 bg-white hover:border-[#B0C4DE] focus:border-[#0B2147] focus:shadow-[0_0_0_3px_rgba(11,33,71,0.08),0_1px_4px_rgba(11,33,71,0.06)]'
              }
              disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed
              ${className}
            `}
            {...props}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-[18px] flex items-center text-slate-400 hover:text-slate-600 focus:outline-hidden transition-colors duration-200"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {/* Small Helper Text */}
        <p className="text-[12px] text-slate-500 leading-tight">
          Password must contain at least 8 characters.
        </p>

        {error && (
          <p
            id={errorId}
            className="text-[12px] font-medium text-red-500"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';
export default PasswordInput;
