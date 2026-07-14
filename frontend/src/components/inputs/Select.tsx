import React, { type SelectHTMLAttributes } from 'react';
import type { DropdownOption } from '../../types';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: DropdownOption[];
  error?: string;
  success?: boolean;
  required?: boolean;
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, error, success, required, className = '', id, placeholder = 'Select an option', ...props }, ref) => {
    const selectId = id || `select-${label.replace(/\s+/g, '-').toLowerCase()}`;
    const errorId = `${selectId}-error`;

    return (
      <div className="w-full flex flex-col gap-0.5">
        <label
          htmlFor={selectId}
          className="text-[13px] font-semibold text-slate-700 flex items-center gap-0.5"
        >
          {label}
          {required && <span className="text-red-500 font-bold" aria-hidden="true">*</span>}
        </label>
        
        <div className="relative rounded-lg">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : undefined}
            className={`
              block w-full rounded-lg border text-[13px] font-medium transition-all outline-hidden
              h-[44px] pl-[18px] pr-[36px] bg-white cursor-pointer appearance-none
              ${error 
                ? 'border-red-500 text-red-900 bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100' 
                : success
                  ? 'border-emerald-500 text-slate-900 bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'
                  : 'border-[rgba(148,163,184,0.30)] text-slate-900 hover:border-[rgba(148,163,184,0.55)] focus:border-[#0B2147] focus:ring-2 focus:ring-[rgba(37,99,235,0.10)] focus:shadow-[0_1px_3px_rgba(11,33,71,0.05)]'
              }
              disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed
              ${className}
            `}
            {...props}
          >
            <option value="" disabled>
              {placeholder}
            </option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          
          <div className="absolute inset-y-0 right-0 pr-[18px] flex items-center pointer-events-none text-slate-400">
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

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

Select.displayName = 'Select';
export default Select;
