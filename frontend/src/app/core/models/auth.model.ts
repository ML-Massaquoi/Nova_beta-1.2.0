export interface User {
  id: string;
  email: string;
  fullName: string;
  profilePictureUrl?: string;
  themePreference: 'light' | 'dark' | 'system';
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
}

export interface OtpVerificationRequest {
  email: string;
  code: string;
  purpose: string;
}