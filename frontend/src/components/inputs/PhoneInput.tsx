import React from 'react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

interface CustomPhoneInputProps {
  label: string;
  value: string;
  onChange: (value?: string) => void;
  onBlur?: () => void;
  error?: string;
  success?: boolean;
  required?: boolean;
  placeholder?: string;
  id?: string;
  onPasteComplete?: () => void;
  onBlurComplete?: () => void;
}

export const CustomPhoneInput: React.FC<CustomPhoneInputProps> = ({
  label,
  value,
  onChange,
  onBlur,
  onPasteComplete,
  onBlurComplete,
  error,
  success,
  required,
  placeholder = 'Enter mobile number',
  id,
}) => {
  const inputId = id || `phone-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full flex flex-col gap-0.5">
      <label
        htmlFor={inputId}
        className="text-[13px] font-semibold text-slate-700 flex items-center gap-0.5"
      >
        {label}
        {required && <span className="text-red-500 font-bold" aria-hidden="true">*</span>}
      </label>

      <div className="phone-input-container w-full rounded-lg">
        <PhoneInput
          id={inputId}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          defaultCountry="IN"
          international
          limitMaxLength
          inputProps={{
            onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
              e.preventDefault();
              const paste = e.clipboardData.getData('text') || '';
              const sanitized = paste.replace(/[^0-9+ ()-]/g, '');
              onChange(((value || '') + sanitized).slice(0, 20));
              if (onPasteComplete) onPasteComplete();
            },
            onBlur: () => {
              if (onBlur) onBlur();
              if (onBlurComplete) onBlurComplete();
            },
            onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
              const allowed = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Delete', 'Tab'];
              if (allowed.includes(e.key)) return;
              if (/^[a-zA-Z]$/.test(e.key)) {
                e.preventDefault();
              }
            },
            maxLength: 20,
          }}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={`
            flex w-full rounded-lg border text-[13px] font-medium transition-all outline-hidden
            h-[44px] px-[18px] bg-white items-center
            placeholder:text-[13px] placeholder:font-normal placeholder:text-[#94A3B8]
            ${error
              ? 'border-red-500 text-red-900 bg-white focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100'
              : success
                ? 'border-emerald-500 text-slate-900 bg-white focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100'
                : 'border-[rgba(148,163,184,0.30)] text-slate-900 hover:border-[rgba(148,163,184,0.55)] focus-within:border-[#0B2147] focus-within:ring-2 focus-within:ring-[rgba(37,99,235,0.10)] focus-within:shadow-[0_1px_3px_rgba(11,33,71,0.05)]'
            }
          `}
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
};

export default CustomPhoneInput;
