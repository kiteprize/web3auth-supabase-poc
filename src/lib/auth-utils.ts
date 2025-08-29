import { AUTH_CONNECTION } from "@web3auth/modal";
import { LoginProvider, PhoneValidationResult } from "@/types/auth";

/**
 * 로그인 제공자를 Web3Auth 연결 타입으로 변환
 */
export function getAuthConnection(provider: LoginProvider) {
  switch (provider) {
    case "google":
      return AUTH_CONNECTION.GOOGLE;
    case "apple":
      return AUTH_CONNECTION.APPLE;
    case "sms_passwordless":
      return AUTH_CONNECTION.SMS_PASSWORDLESS;
    case "email_passwordless":
      return AUTH_CONNECTION.EMAIL_PASSWORDLESS;
    default:
      return AUTH_CONNECTION.GOOGLE;
  }
}

/**
 * 이메일 주소 유효성 검사
 */
export function validateEmail(email: string): { isValid: boolean; error?: string } {
  const trimmedEmail = email.trim();
  
  if (!trimmedEmail) {
    return { isValid: false, error: '이메일을 입력해주세요.' };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    return { isValid: false, error: '올바른 이메일 형식을 입력해주세요.' };
  }
  
  return { isValid: true };
}

/**
 * 한국 전화번호 유효성 검사 및 Web3Auth 형식 변환
 */
export function validateAndFormatPhone(phone: string): PhoneValidationResult {
  const trimmedPhone = phone.trim();
  
  if (!trimmedPhone) {
    return { isValid: false, error: '전화번호를 입력해주세요.' };
  }
  
  // 숫자만 추출
  const cleaned = trimmedPhone.replace(/\D/g, '');
  
  // 한국 전화번호 검증 (010, 011, 016, 017, 018, 019로 시작하는 11자리)
  const phoneRegex = /^(010|011|016|017|018|019)\d{8}$/;
  if (!phoneRegex.test(cleaned)) {
    return {
      isValid: false,
      error: '올바른 한국 전화번호를 입력해주세요. (010, 011, 016, 017, 018, 019로 시작하는 11자리)'
    };
  }
  
  // Web3Auth 형식으로 변환: +82-{앞의0제거한번호}
  const withoutLeadingZero = cleaned.startsWith('0') ? cleaned.slice(1) : cleaned;
  const formattedPhone = `+82-${withoutLeadingZero}`;
  
  return {
    isValid: true,
    formattedPhone
  };
}

/**
 * 입력된 전화번호에 대한 Web3Auth 형식 미리보기 생성
 */
export function getPhonePreview(phone: string): string {
  if (!phone.trim()) return '';
  
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 0) return '';
  
  const withoutLeadingZero = cleaned.startsWith('0') ? cleaned.slice(1) : cleaned;
  return `+82-${withoutLeadingZero}`;
}

/**
 * 로그인 오류 메시지를 사용자 친화적 메시지로 변환
 */
export function getLoginErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('phone number in the following format')) {
      return '전화번호 형식 오류: Web3Auth 요구 형식은 +국가코드-전화번호 입니다.';
    }
    
    if (message.includes('invalid phone number')) {
      return '유효하지 않은 전화번호입니다. 다시 확인해주세요.';
    }
    
    if (message.includes('invalid email')) {
      return '유효하지 않은 이메일입니다. 다시 확인해주세요.';
    }
    
    return error.message;
  }
  
  return '로그인 중 오류가 발생했습니다.';
}