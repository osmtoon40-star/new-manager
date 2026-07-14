import api from './api';
import type { EmployeeRegistrationInput, RegistrationResponse } from '../types';

/**
 * Service to register a new employee.
 * It serializes registration data into FormData and submits it to the backend.
 */
export const registerEmployee = async (data: EmployeeRegistrationInput): Promise<RegistrationResponse> => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      if (value instanceof Date) {
        formData.append(key, value.toISOString());
      } else if (value instanceof File) {
        formData.append(key, value);
      } else {
        formData.append(key, String(value));
      }
    }
  });

  try {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.log('[employeeService] Preparing registration FormData keys:');
      for (const key of Object.keys(data)) {
        // eslint-disable-next-line no-console
        console.log(' -', key, typeof (data as any)[key], (data as any)[key] instanceof File ? '(File)' : '');
      }
    }
    // Let axios/browser set the proper multipart/form-data boundary.
    const response = await api.post<RegistrationResponse>('/auth/register', formData, {
      headers: { 'Content-Type': undefined as unknown as string },
    });
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.log('[employeeService] Registration response:', response.status, response.data);
    }
    return response.data;
  } catch (error: any) {
    // eslint-disable-next-line no-console
    console.error('[employeeService] Registration error raw:', error && (error.stack || error));
    throw new Error(error.response?.data?.message || 'Server error. Registration failed.');
  }
};

export default registerEmployee;
