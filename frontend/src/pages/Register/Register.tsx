import React, { useState, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, ArrowRight, User, Mail, Hash, MapPin, Lock, Shield } from 'lucide-react';

import { registerSchema, type RegisterFormFields } from '../../schemas/registerSchema';
import { registerEmployee } from '../../services/employeeService';
import DatePickerInput from '../../components/inputs/DatePickerInput';
import Input from '../../components/inputs/Input';
import PasswordInput from '../../components/inputs/PasswordInput';
import CustomPhoneInput from '../../components/inputs/PhoneInput';
import ProfileUpload from '../../components/inputs/ProfileUpload';
import Select from '../../components/inputs/Select';
import AuthPanelIllustration from '../../components/illustrations/AuthPanelIllustration';
import { GENDER_OPTIONS, NATIONALITY_OPTIONS, COUNTRY_OPTIONS, INDIA_STATE_OPTIONS, US_STATE_OPTIONS, UK_STATE_OPTIONS, CANADA_STATE_OPTIONS, AUSTRALIA_STATE_OPTIONS } from '../../constants';

const sec = 'rounded-2xl bg-white/80 backdrop-blur-[1px] border border-slate-100/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-2.5 flex flex-col gap-1.5';
const secTitle = 'flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.09em] text-slate-400 border-b border-slate-100 pb-0.5';
const grid2 = 'grid grid-cols-2 gap-x-1.5 gap-y-1';
const grid3 = 'grid grid-cols-3 gap-x-1.5 gap-y-1';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    trigger,
    formState: { errors, dirtyFields },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    defaultValues: {
      profilePicture: null,
      firstName: '',
      middleName: '',
      lastName: '',
      dateOfBirth: null,
      gender: 'Male',
      workEmail: '',
      phoneNumber: '',
      address: '',
      nationality: '',
      country: '',
      state: '',
      postalCode: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const selectedCountry = watch('country');

  useEffect(() => {
    setValue('state', '');
  }, [selectedCountry, setValue]);

  const onSubmit = async (data: RegisterFormFields) => {
    setIsPending(true);
    const toastId = toast.loading('Registering employee account...');
    try {
      let profilePictureUrl = '';
      if (data.profilePicture) {
        profilePictureUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(data.profilePicture as File);
        });
      }
      const response = await registerEmployee({
        ...(data as any),
        profilePicture: data.profilePicture as File,
      } as any);

      if (response && response.success) {
        const token = response.data?.data?.token;
        const user = response.data?.data?.user || null;
        if (token) localStorage.setItem('auth_token', token);
        if (user) {
          if (profilePictureUrl) user.profileImageUrl = profilePictureUrl;
          localStorage.setItem('registered_employee', JSON.stringify(user));
        }
        if (profilePictureUrl) localStorage.setItem('registered_employee_profile_preview', profilePictureUrl);
        toast.success('Registration successful! Please verify your email.', { id: toastId });
        const email = user?.workEmail || data.workEmail;
        localStorage.setItem('verify_email', email);
        navigate(`/verify-email?email=${encodeURIComponent(email)}`);
      } else {
        throw new Error(response?.message || 'Registration failed');
      }
    } catch (error: any) {
      const userMsg = error?.response?.data?.message || error?.message || 'Failed to complete registration.';
      toast.error(userMsg, { id: toastId });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <>
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[1040px] bg-[rgba(255,255,255,0.96)] backdrop-blur-[18px] rounded-[28px] shadow-[0_8px_32px_rgba(0,0,0,0.12),0_32px_80px_rgba(0,0,0,0.16),0_1px_0_rgba(255,255,255,0.8)_inset] border border-[rgba(203,213,228,0.55)] p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
      <div className="lg:col-span-7 flex flex-col gap-3 relative">
        <div className="absolute top-16 -left-8 w-[300px] h-[300px] bg-[radial-gradient(ellipse_at_center,rgba(11,33,71,0.04)_0%,transparent_65%)] blur-[60px] pointer-events-none -z-10" aria-hidden="true" />
        <div className="absolute bottom-32 -right-6 w-[200px] h-[200px] bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.03)_0%,transparent_65%)] blur-[60px] pointer-events-none -z-10" aria-hidden="true" />
        <div className="flex flex-col gap-1 border-b border-slate-100/80 pb-1.5 mt-1">
          <h1 className="text-[26px] font-extrabold text-[#0F172A] leading-[1.2] tracking-[-0.02em]">
            Create an account
          </h1>
          <p className="text-[13px] font-normal text-[#4E6380] leading-relaxed">
            Enter details below to register the employee into the corporate HR database.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2">
          <Controller
            name="profilePicture"
            control={control}
            render={({ field: { value, onChange } }) => (
              <ProfileUpload
                value={value}
                onChange={onChange}
                error={errors.profilePicture?.message?.toString()}
                required
              />
            )}
          />

          <section className={sec}>
            <h3 className={secTitle}><User className="h-3 w-3" /> 1. Personal Information</h3>

            <div className={grid3}>
              <Input
                label="First Name"
                placeholder="First name"
                required
                icon={<User className="h-4 w-4" />}
                error={errors.firstName?.message?.toString()}
                success={!!(dirtyFields.firstName && !errors.firstName)}
                {...register('firstName')}
                inputProps={{
                  maxLength: 30,
                  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
                    e.preventDefault();
                    const paste = e.clipboardData.getData('text') || '';
                    const cleaned = paste.replace(/[^A-Za-z]/g, '');
                    setValue('firstName', cleaned.slice(0, 30));
                  },
                  onBeforeInput: (e: React.FormEvent<HTMLInputElement> & { data?: string }) => {
                    const ch = (e as any).data;
                    if (ch && !/^[A-Za-z]$/.test(ch)) {
                      e.preventDefault();
                    }
                  },
                  onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                    setValue('firstName', (e.target as HTMLInputElement).value.trim());
                  },
                }}
              />
              <Input
                label="Middle Name"
                placeholder="Middle (optional)"
                error={errors.middleName?.message?.toString()}
                success={!!(dirtyFields.middleName && !errors.middleName)}
                {...register('middleName')}
                inputProps={{
                  maxLength: 30,
                  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
                    e.preventDefault();
                    const paste = e.clipboardData.getData('text') || '';
                    const cleaned = paste.replace(/[^A-Za-z]/g, '');
                    setValue('middleName', cleaned.slice(0, 30));
                  },
                  onBeforeInput: (e: React.FormEvent<HTMLInputElement> & { data?: string }) => {
                    const ch = (e as any).data;
                    if (ch && !/^[A-Za-z]$/.test(ch)) {
                      e.preventDefault();
                    }
                  },
                  onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                    setValue('middleName', (e.target as HTMLInputElement).value.trim());
                  },
                }}
              />
              <Input
                label="Last Name"
                placeholder="Last name"
                required
                icon={<User className="h-4 w-4" />}
                error={errors.lastName?.message?.toString()}
                success={!!(dirtyFields.lastName && !errors.lastName)}
                {...register('lastName')}
                inputProps={{
                  maxLength: 30,
                  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
                    e.preventDefault();
                    const paste = e.clipboardData.getData('text') || '';
                    const cleaned = paste.replace(/[^A-Za-z]/g, '');
                    setValue('lastName', cleaned.slice(0, 30));
                  },
                  onBeforeInput: (e: React.FormEvent<HTMLInputElement> & { data?: string }) => {
                    const ch = (e as any).data;
                    if (ch && !/^[A-Za-z]$/.test(ch)) {
                      e.preventDefault();
                    }
                  },
                  onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                    setValue('lastName', (e.target as HTMLInputElement).value.trim());
                  },
                }}
              />
            </div>

            <div className={grid3}>
              <Controller
                name="dateOfBirth"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <DatePickerInput
                    label="Date of Birth"
                    selected={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    required
                    placeholderText="Date of birth"
                    error={errors.dateOfBirth?.message?.toString()}
                    success={!!(dirtyFields.dateOfBirth && !errors.dateOfBirth)}
                    inputProps={{ className: "rounded-lg" }}
                  />
                )}
              />
              <Select
                label="Nationality"
                options={NATIONALITY_OPTIONS}
                required
                placeholder="Nationality"
                error={errors.nationality?.message?.toString()}
                success={!!(dirtyFields.nationality && !errors.nationality)}
                {...register('nationality')}
                className="rounded-lg"
              />
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-slate-700 flex items-center gap-0.5">
                Gender <span className="font-bold text-red-500" aria-hidden="true">*</span>
              </span>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
                {GENDER_OPTIONS.map((option) => (
                  <label
                    key={option}
                    className="flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-slate-600 select-none"
                  >
                    <input
                      type="radio"
                      value={option}
                      className="h-4 w-4 appearance-none rounded-full border-2 border-[rgba(11,33,71,0.25)] bg-white checked:border-[#0B2147] checked:bg-[radial-gradient(circle,#0B2147_4px,transparent_4px)] focus:ring-2 focus:ring-[#0B2147]/20 focus:outline-hidden cursor-pointer transition-all duration-150"
                      {...register('gender')}
                    />
                    {option}
                  </label>
                ))}
              </div>
              {errors.gender && (
                <p className="text-[11px] font-medium text-red-500 mt-0.5 pl-1" role="alert">
                  {errors.gender.message?.toString()}
                </p>
              )}
            </div>
          </section>

          <section className={sec}>
            <h3 className={secTitle}><Mail className="h-3 w-3" /> 2. Contact Information</h3>

            <div className={grid2}>
              <Input
                label="Email Address"
                type="email"
                placeholder="name@company.com"
                required
                icon={<Mail className="h-4 w-4" />}
                error={errors.workEmail?.message?.toString()}
                success={!!(dirtyFields.workEmail && !errors.workEmail)}
                inputProps={{
                  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
                    e.preventDefault();
                    const paste = e.clipboardData.getData('text') || '';
                    const cleaned = paste.trim();
                    setValue('workEmail', cleaned);
                    trigger('workEmail');
                  },
                  onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                    const trimmed = (e.target as HTMLInputElement).value.trim();
                    setValue('workEmail', trimmed);
                    trigger('workEmail');
                  },
                }}
                {...register('workEmail')}
              />
              <Controller
                name="phoneNumber"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => {
                  const wrappedOnChange = (val?: string) => {
                    const v = val || '';
                    const digits = v.replace(/\D/g, '');
                    const countryVal = (watch('country') || '').toLowerCase();
                    const maxMap: Record<string, number> = {
                      india: 10,
                      'united states': 10,
                      'united kingdom': 10,
                      canada: 10,
                      australia: 9,
                    };
                    let max = 15;
                    for (const k of Object.keys(maxMap)) {
                      if (countryVal.includes(k)) {
                        max = maxMap[k];
                        break;
                      }
                    }
                    if (digits.length > max) {
                      const truncated = digits.slice(0, max);
                      setValue('phoneNumber', truncated);
                      trigger('phoneNumber');
                    } else if (digits.length === max) {
                      onChange(v);
                      trigger('phoneNumber');
                    } else {
                      onChange(v);
                    }
                  };

                  return (
                    <CustomPhoneInput
                      label="Mobile Number"
                      value={value}
                      onChange={wrappedOnChange}
                      onBlur={() => {
                        if (onBlur) onBlur();
                      }}
                      onBlurComplete={() => trigger('phoneNumber')}
                      onPasteComplete={() => trigger('phoneNumber')}
                      required
                      placeholder="Mobile number"
                      error={errors.phoneNumber?.message?.toString()}
                      success={!!(dirtyFields.phoneNumber && !errors.phoneNumber)}
                    />
                  );
                }}
              />
            </div>

            <div className="flex flex-col gap-0.5">
              <label className="flex items-center gap-0.5 text-[13px] font-semibold text-slate-700" htmlFor="address">
                Street Address <span className="font-bold text-red-500" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-[18px] top-3 pointer-events-none text-slate-400 z-10">
                  <MapPin className="h-4 w-4" />
                </div>
                <textarea
                  id="address"
                  rows={1}
                  placeholder="Enter complete residential address"
                  className={`w-full min-h-[70px] resize-y rounded-lg border border-[rgba(148,163,184,0.30)] pl-[44px] pr-[18px] py-[10px] text-[13px] font-medium text-[#0F172A] outline-hidden transition-all placeholder:text-[13px] placeholder:text-[#94A3B8] leading-6 ${
                  errors.address
                    ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                    : dirtyFields.address && !errors.address
                      ? 'border-emerald-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'
                      : 'hover:border-[rgba(148,163,184,0.55)] focus:border-[#0B2147] focus:ring-2 focus:ring-[rgba(37,99,235,0.10)]'
                }`}
                maxLength={100}
                onPaste={(e) => {
                  const paste = e.clipboardData.getData('text') || '';
                  if (paste.length > 100) {
                    e.preventDefault();
                    const truncated = paste.slice(0, 100);
                    setValue('address', truncated);
                  }
                }}
                {...register('address')}
              />
              </div>
              <AnimatePresence>
                {errors.address && (
                  <motion.p
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[11px] font-medium text-red-500 pl-1"
                    role="alert"
                  >
                    {errors.address.message?.toString()}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className={grid3}>
              <Select
                label="Country"
                options={COUNTRY_OPTIONS}
                required
                placeholder="Country"
                error={errors.country?.message?.toString()}
                success={!!(dirtyFields.country && !errors.country)}
                {...register('country')}
                className="rounded-lg"
              />
              <Select
                label="State"
                options={
                  selectedCountry === 'India (Indian)' ? INDIA_STATE_OPTIONS :
                  selectedCountry === 'United States (American)' ? US_STATE_OPTIONS :
                  selectedCountry === 'United Kingdom (British)' ? UK_STATE_OPTIONS :
                  selectedCountry === 'Canada (Canadian)' ? CANADA_STATE_OPTIONS :
                  selectedCountry === 'Australia (Australian)' ? AUSTRALIA_STATE_OPTIONS :
                  []
                }
                required
                placeholder="State"
                error={errors.state?.message?.toString()}
                success={!!(dirtyFields.state && !errors.state)}
                {...register('state')}
                className="rounded-lg"
              />
              <Input
                label="Postal Code"
                placeholder="Postal code"
                required
                icon={<Hash className="h-4 w-4" />}
                inputProps={{
                  maxLength: selectedCountry === 'India (Indian)' ? 6 : 10,
                  onBeforeInput: (e: React.FormEvent<HTMLInputElement> & { data?: string }) => {
                    const ch = (e as any).data;
                    if (ch && !/^[0-9]$/.test(ch)) {
                      e.preventDefault();
                    }
                  },
                  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
                    e.preventDefault();
                    const paste = e.clipboardData.getData('text') || '';
                    const cleaned = paste.replace(/\D/g, '');
                    setValue('postalCode', cleaned.slice(0, selectedCountry === 'India (Indian)' ? 6 : 10));
                  },
                }}
                error={errors.postalCode?.message?.toString()}
                success={!!(dirtyFields.postalCode && !errors.postalCode)}
                {...register('postalCode')}
              />
            </div>
          </section>

          <section className={sec}>
            <h3 className={secTitle}><Shield className="h-3 w-3" /> 3. Account Security</h3>
            <div className={grid2}>
              <PasswordInput
                label="Password"
                placeholder="Create password"
                required
                error={errors.password?.message?.toString()}
                success={!!(dirtyFields.password && !errors.password)}
                {...register('password')}
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Confirm password"
                required
                icon={<Lock className="h-4 w-4" />}
                error={errors.confirmPassword?.message?.toString()}
                success={!!(dirtyFields.confirmPassword && !errors.confirmPassword)}
                {...register('confirmPassword')}
              />
            </div>
          </section>

          <div className="flex flex-col gap-1 pt-2 border-t border-slate-100">
            <div className="flex flex-col gap-0">
              <label className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200/60 bg-slate-50 px-3.5 py-1.5 transition-colors">
                <input
                  type="checkbox"
                  className="h-4 w-4 appearance-none rounded border-2 border-[rgba(11,33,71,0.30)] bg-white checked:border-[#0B2147] checked:bg-[#0B2147] focus:ring-2 focus:ring-[#0B2147]/20 focus:outline-hidden cursor-pointer transition-all duration-150"
                  {...register('acceptTerms')}
                />
                <span className="text-[12.5px] text-slate-600 leading-snug">
                  I have read and agree to{' '}
                  <Link to="/terms" className="text-[13px] font-semibold text-blue-600 underline hover:text-blue-700" onClick={(e) => e.stopPropagation()}>
                    Terms & Conditions
                  </Link>{' '}
                  and Privacy Policy.
                  <span className="font-bold text-red-500" aria-hidden="true"> *</span>
                </span>
              </label>
              <AnimatePresence>
                {errors.acceptTerms && (
                  <motion.p
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[11px] font-medium text-red-500 pl-4"
                    role="alert"
                  >
                    {errors.acceptTerms.message?.toString()}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="flex h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#0B2147] [background-image:linear-gradient(to_bottom,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0.03)_45%,transparent_50%)] hover:bg-[#0d2a56] px-8 text-[14px] font-semibold text-white shadow-[0_1px_0_rgba(255,255,255,0.15)_inset,0_2px_10px_rgba(11,33,71,0.30),0_1px_2px_rgba(11,33,71,0.20)] transition-all duration-200 ease-out hover:-translate-y-[1px] hover:shadow-[0_1px_0_rgba(255,255,255,0.15)_inset,0_8px_24px_rgba(11,33,71,0.35),0_2px_6px_rgba(11,33,71,0.20)] active:translate-y-0 active:scale-[0.98] active:shadow-[0_1px_0_rgba(255,255,255,0.10)_inset,0_1px_4px_rgba(11,33,71,0.20)] disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting…
                </>
              ) : (
                <>
                  Register
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-center text-[13px] text-[#4E6380] leading-relaxed pb-1">
              Already have an account?{' '}
              <Link className="text-[13px] font-semibold text-[#0B2147] underline underline-offset-2 hover:text-blue-700 transition-colors duration-200" to="/login">
                Log In
              </Link>
            </p>
          </div>
        </form>
      </div>

      <div className="lg:col-span-4 lg:col-start-9 rounded-[22px] p-5 lg:p-6 flex flex-col gap-5 bg-gradient-to-br from-white via-[#f4f8ff] to-[#e8f0fb] border border-[rgba(203,213,228,0.50)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.90),0_4px_16px_rgba(11,33,71,0.07),0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden transition-all duration-250 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.90),0_8px_24px_rgba(11,33,71,0.10),0_1px_3px_rgba(0,0,0,0.06)]">
        <div className="flex flex-col gap-2">
          <h2 className="text-[26px] font-extrabold text-slate-950 leading-[1.2] tracking-[-0.02em]">
            Employee Registration
          </h2>
          <p className="text-[13px] font-medium text-[#4E6380] leading-relaxed">
            Create your employee account securely in under a minute.
          </p>
        </div>

        <div className="mt-1 scale-[0.95] origin-bottom">
          <AuthPanelIllustration />
        </div>
      </div>
    </motion.div>
    </>
  );
};

export default Register;
