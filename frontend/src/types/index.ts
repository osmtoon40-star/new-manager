export interface DropdownOption {
  value: string;
  label: string;
}

export type GenderType = 'Male' | 'Female' | 'Other' | 'Prefer Not to Say';

export interface EmployeeRegistrationInput {
  profilePicture: File | null;
  firstName: string;
  middleName?: string;
  lastName: string;
  employeeId?: string;
  workEmail: string;
  personalEmail?: string;
  phoneNumber: string;
  alternatePhoneNumber?: string;
  gender: GenderType;
  dateOfBirth: Date | null;
  nationality: string;
  employmentType?: string;
  joiningDate?: Date | null;
  address: string;
  city?: string;
  country?: string;
  state?: string;
  postalCode?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms: boolean;
}

export interface UserData {
  _id?: string;
  id: string;
  workEmail: string;
  isVerified?: boolean;
  role?: 'super-admin' | 'member';
  status?: 'active' | 'blocked';
  firstName?: string;
  lastName?: string;
  middleName?: string;
  profileImageUrl?: string;
  phoneNumber?: string;
  createdAt?: string;
}

export interface AdminUser {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  workEmail: string;
  role: 'super-admin' | 'member';
  status: 'active' | 'blocked';
  profileImageUrl?: string;
  createdAt: string;
  isVerified: boolean;
}

export interface RegistrationResponse {
  success: boolean;
  message: string;
  data?: {
    user: UserData;
    token: string;
  };
}

export interface OtpVerifyResponse {
  success: boolean;
  message: string;
  data?: {
    user: UserData;
    token: string;
  };
}

export interface ResendOtpResponse {
  success: boolean;
  message: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
  data?: {
    resetToken?: string;
  };
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    user: UserData;
    token: string;
  };
  needsVerification?: boolean;
  email?: string;
}
