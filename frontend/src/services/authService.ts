import api from './api';
import type {
  OtpVerifyResponse,
  ResendOtpResponse,
  ForgotPasswordResponse,
  LoginResponse,
} from '../types';

export const verifyEmailOTP = async (email: string, otp: string): Promise<OtpVerifyResponse> => {
  const res = await api.post<OtpVerifyResponse>('/auth/verify-email', { email, otp });
  return res.data;
};

export const resendEmailOTP = async (email: string): Promise<ResendOtpResponse> => {
  const res = await api.post<ResendOtpResponse>('/auth/resend-otp', { email });
  return res.data;
};

export const resendVerificationEmail = async (email: string): Promise<ResendOtpResponse> => {
  const res = await api.post<ResendOtpResponse>('/auth/resend-verification', { email });
  return res.data;
};

export const forgotPassword = async (email: string): Promise<ForgotPasswordResponse> => {
  const res = await api.post<ForgotPasswordResponse>('/auth/forgot-password', { email });
  return res.data;
};

export const verifyResetOTP = async (email: string, otp: string): Promise<ForgotPasswordResponse> => {
  const res = await api.post<ForgotPasswordResponse>('/auth/verify-reset-otp', { email, otp });
  return res.data;
};

export const resetPassword = async (resetToken: string, password: string): Promise<ForgotPasswordResponse> => {
  const res = await api.post<ForgotPasswordResponse>('/auth/reset-password', { resetToken, password });
  return res.data;
};

export const login = async (workEmail: string, password: string): Promise<LoginResponse> => {
  const res = await api.post<LoginResponse>('/auth/login', { workEmail, password });
  return res.data;
};

// ─── Admin API ────────────────────────────────────────────────

export const getUsers = async (): Promise<{ success: boolean; message: string; data: { users: any[] } }> => {
  const res = await api.get('/auth/users');
  return res.data;
};

export const blockUser = async (userId: string): Promise<{ success: boolean; message: string }> => {
  const res = await api.patch(`/auth/users/${userId}/block`);
  return res.data;
};

export const unblockUser = async (userId: string): Promise<{ success: boolean; message: string }> => {
  const res = await api.patch(`/auth/users/${userId}/unblock`);
  return res.data;
};
