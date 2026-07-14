import React, { type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  success?: boolean;
  required?: boolean;
  icon?: React.ReactNode;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, success, required, icon, className = '', id, inputProps = {}, ...props }, ref) => {
    const inputId = id || `input-${label.replace(/\s+/g, '-').toLowerCase()}`;
    const errorId = `${inputId}-error`;

    const {
      onBlur: inputPropsOnBlur,
      onChange: inputPropsOnChange,
      onPaste: inputPropsOnPaste,
      ...restInputProps
    } = inputProps;

    const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      if (props.onBlur) props.onBlur(event);
      if (inputPropsOnBlur) inputPropsOnBlur(event);
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (props.onChange) props.onChange(event);
      if (inputPropsOnChange) inputPropsOnChange(event);
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
      if (props.onPaste) props.onPaste(event);
      if (inputPropsOnPaste) inputPropsOnPaste(event);
    };

    return (
      <div className="w-full flex flex-col gap-0.5">
        <label
          htmlFor={inputId}
          className="text-[13px] font-semibold text-slate-700 flex items-center gap-0.5"
        >
          {label}
          {required && <span className="text-red-500 font-bold" aria-hidden="true">*</span>}
        </label>
        
        <div className="relative rounded-lg">
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-[18px] flex items-center pointer-events-none text-slate-400">
              {icon}
            </div>
          )}
          
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : undefined}
            className={`
              block w-full rounded-lg border text-[13px] font-medium transition-all duration-200 ease-out outline-hidden
              h-[44px] ${icon ? 'pl-[44px]' : 'pl-[18px]'} pr-[18px]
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
            onBlur={handleBlur}
            onChange={handleChange}
            onPaste={handlePaste}
            {...restInputProps}
          />
        </div>

        {error && (
          <p
            id={errorId}
            className="text-[12px] font-medium text-red-500 mt-0.5"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
