import React from 'react';
import DatePicker from 'react-datepicker';
import { Calendar } from 'lucide-react';
import 'react-datepicker/dist/react-datepicker.css';

interface DatePickerInputProps {
  label: string;
  selected: Date | null;
  onChange: (date: Date | null) => void;
  onBlur?: () => void;
  error?: string;
  success?: boolean;
  required?: boolean;
  placeholderText?: string;
  id?: string;
}

export const DatePickerInput: React.FC<DatePickerInputProps> = ({
  label,
  selected,
  onChange,
  onBlur,
  error,
  success,
  required,
  placeholderText = 'Select Date',
  id,
}) => {
  const inputId = id || `datepicker-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const errorId = `${inputId}-error`;

  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() - 18);

  return (
    <div className="w-full flex flex-col gap-0.5">
      <label
        htmlFor={inputId}
        className="text-[13px] font-semibold text-slate-700 flex items-center gap-0.5"
      >
        {label}
        {required && <span className="text-red-500 font-bold" aria-hidden="true">*</span>}
      </label>

      <div className="relative rounded-lg w-full">
        <div className="absolute inset-y-0 left-0 pl-[18px] flex items-center pointer-events-none text-slate-400 z-10">
          <Calendar className="h-4 w-4" />
        </div>

        <DatePicker
          selected={selected}
          onChange={onChange}
          onBlur={onBlur}
          id={inputId}
          placeholderText={placeholderText}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          maxDate={maxDate}
          minDate={new Date(1900, 0, 1)}
          showYearDropdown
          showMonthDropdown
          scrollableYearDropdown
          yearDropdownItemNumber={120}
          dropdownMode="select"
          dateFormat="dd MMM yyyy"
          className={`
            block w-full rounded-lg border text-[13px] font-medium transition-all outline-hidden
            h-[44px] pl-[44px] pr-[18px] bg-white cursor-pointer w-full
            placeholder:text-[13px] placeholder:font-normal placeholder:text-[#94A3B8]
            ${error
              ? 'border-red-500 text-red-900 bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100'
              : success
                ? 'border-emerald-500 text-slate-900 bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'
                : 'border-[rgba(148,163,184,0.30)] text-slate-900 bg-white hover:border-[rgba(148,163,184,0.55)] focus:border-[#0B2147] focus:ring-2 focus:ring-[rgba(37,99,235,0.10)] focus:shadow-[0_1px_3px_rgba(11,33,71,0.05)]'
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

export default DatePickerInput;
