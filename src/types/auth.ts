export type LoginMode = 'select' | 'email' | 'sms';

export type LoginProvider = 'google' | 'apple' | 'sms_passwordless' | 'email_passwordless';

export interface UserInfo {
  email?: string;
  name?: string;
  profileImage?: string;
  verifier?: string;
  verifierId?: string;
  typeOfLogin?: string;
}

export interface AuthFormState {
  mode: LoginMode;
  email: string;
  phone: string;
  isLoading: boolean;
  error: string;
}

export interface AuthFormActions {
  setMode: (mode: LoginMode) => void;
  setEmail: (email: string) => void;
  setPhone: (phone: string) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string) => void;
  clearError: () => void;
  reset: () => void;
}

export interface LoginFormProps {
  onBack: () => void;
  onSubmit: (type: LoginProvider, hint?: string) => void;
  isLoading: boolean;
  error: string;
}

export interface PhoneValidationResult {
  isValid: boolean;
  error?: string;
  formattedPhone?: string;
}