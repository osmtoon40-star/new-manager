import { z } from 'zod';
import { isEnterpriseEmailValid } from '../utils/email';
import { isEnterprisePhoneValid } from '../utils/phone';

const ALPHABET_ONLY = /^[A-Za-z]+$/;
const DIGITS_ONLY = /^\d+$/;

const getAge = (dob: Date): number => {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDelta = today.getMonth() - dob.getMonth();

  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }

  return age;
};

const createNameSchema = (label: string) =>
  z
    .string()
    .refine((v) => typeof v === 'string' && v.trim().length > 0, {
      message: `Please enter your ${label.toLowerCase()}.`,
    })
    .refine((v) => v.trim().length >= 2, {
      message: `${label} must contain at least 2 letters.`,
    })
    .refine((v) => v.trim().length <= 30, {
      message: `${label} cannot exceed 30 characters.`,
    })
    .refine((v) => ALPHABET_ONLY.test(v.trim()), {
      message: `${label} can contain only alphabets.`,
    })
    .refine((v) => !/\s/.test(v), {
      message: `${label} cannot contain spaces.`,
    })
    .transform((v) => v.trim());

export const registerSchema = z
  .object({
    profilePicture: z
      .any()
      .refine((value) => value instanceof File, {
        message: 'Please upload a profile picture.',
      })
      .refine((file) => !file || file.size <= 2 * 1024 * 1024, {
        message: 'Profile picture must be under 2MB.',
      })
      .refine((file) => !file || ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type), {
        message: 'Supported formats: JPG, JPEG, PNG, WEBP.',
      }),

    firstName: createNameSchema('First name'),
    middleName: z
      .string()
      .optional()
      .refine((val: any) => !val || (typeof val === 'string' && val.trim().length >= 2 && /^[A-Za-z]+$/.test(val.trim()) && val.trim().length <= 30 && !/\s/.test(val)), {
        message: 'Middle name can contain only alphabets and must be between 2 and 30 characters.',
      })
      .transform((v) => (typeof v === 'string' ? v.trim() : v)),
    lastName: createNameSchema('Last name'),

    dateOfBirth: z
      .any()
      .refine((date) => date !== null && date !== undefined, {
        message: 'Please select your date of birth.',
      })
      .refine((date) => date instanceof Date && !Number.isNaN(date.getTime()), {
        message: 'Please select a valid date of birth.',
      })
      .refine((date) => date instanceof Date && getAge(date) >= 18 && getAge(date) <= 70, {
        message: 'Employee age must be between 18 and 70 years.',
      }),

    gender: z.enum(['Male', 'Female', 'Other', 'Prefer Not to Say'], {
      message: 'Please select your gender.',
    }),

    nationality: z.string().min(1, 'Please select your nationality.'),

    workEmail: z
      .string()
      .min(1, 'Please enter your work email.')
      .transform((v) => (typeof v === 'string' ? v.trim() : v))
      .refine((v) => isEnterpriseEmailValid(v as string), { message: 'Please enter a valid email address.' }),

    personalEmail: z
      .string()
      .optional()
      .transform((v) => (typeof v === 'string' ? v.trim() : v))
      .refine((v: any) => !v || isEnterpriseEmailValid(v as string), { message: 'Please enter a valid personal email.' }),

    phoneNumber: z
      .string()
      .min(1, 'Please enter your mobile number.')
      .refine((value: string) => /^\+?[0-9 ()-]{7,20}$/.test(value), {
        message: 'Mobile number must contain only digits.',
      }),

    address: z
      .string()
      .min(1, 'Please enter your address.')
      .refine((v) => v.trim().length >= 3, {
        message: 'Address cannot contain only numbers.',
      })
      .refine((v) => v.trim().length <= 100, {
        message: 'Address cannot exceed 100 characters.',
      })
      .transform((v) => v.trim()),

    country: z.string().min(1, 'Please select your country.'),
    state: z.string().min(1, 'Please select your state.'),

    postalCode: z
      .string()
      .min(1, 'Please enter your postal code.')
      .refine((value) => DIGITS_ONLY.test(value.trim()), {
        message: 'Postal code must contain digits only.',
      }),

    password: z
      .string()
      .min(1, 'Please enter your password.')
      .min(8, 'Password must contain at least 8 characters.')
      .refine((val: string) => /[A-Z]/.test(val), { message: 'Password must include an uppercase letter.' })
      .refine((val: string) => /[a-z]/.test(val), { message: 'Password must include a lowercase letter.' })
      .refine((val: string) => /[0-9]/.test(val), { message: 'Password must include a number.' })
      .refine((val: string) => /[^A-Za-z0-9]/.test(val), { message: 'Password must include a special character.' }),

    confirmPassword: z.string().min(1, 'Please confirm your password.'),

    acceptTerms: z.boolean().refine((value) => value === true, {
      message: 'Please accept the Terms & Conditions.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })
  .superRefine((data, ctx) => {
    // Phone: use enterprise phone validator
    const phoneRaw = data.phoneNumber || '';
    if (!isEnterprisePhoneValid(phoneRaw, data.country)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['phoneNumber'], message: 'Please enter a valid phone number.' });
    }

    // Postal code length rules by country (basic)
    const pc = (data.postalCode || '').trim();
    if (data.country === 'United States (American)') {
      if (!/^\d{5}(-\d{4})?$/.test(pc)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['postalCode'], message: 'Postal code length is incorrect.' });
      }
    } else if (data.country === 'India (Indian)') {
      if (!/^\d{6}$/.test(pc)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['postalCode'], message: 'Postal code length is incorrect.' });
      }
    } else {
      if (pc.length < 3 || pc.length > 10) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['postalCode'], message: 'Postal code length is incorrect.' });
      }
    }
  });

export type RegisterFormFields = z.infer<typeof registerSchema>;
