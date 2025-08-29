"use client";

import React, { useState, useEffect } from 'react';
import { useAuth, type LoginMethod, type User } from '@/lib/auth/AuthContext';
import { useGeolocation } from '@/hooks/useGeolocation';
import { countries, getInternationalPhoneNumber, validatePhoneNumber, type Country } from '@/lib/countries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, LoadingSpinner } from '@/components/atoms';
import { LoginButton, EmailInput, PhoneInput } from '@/components/molecules';
import { ArrowLeft } from 'lucide-react';

export type LoginFormTheme = 'light' | 'dark' | 'auto';
export type LoginFormMode = 'select' | 'email' | 'phone';

export interface AutoLoginFormProps {
  // 선택적 커스터마이제이션 옵션들
  theme?: LoginFormTheme;
  redirectTo?: string;
  onSuccess?: (user: User) => void;
  onError?: (error: Error) => void;
  methods?: LoginMethod[];
  className?: string;
  
  // UI 커스터마이제이션
  title?: string;
  description?: string;
  showBackButton?: boolean;
  
  // 기능 옵션
  enableGeolocation?: boolean;
  autoRedirect?: boolean;
}

export const AutoLoginForm: React.FC<AutoLoginFormProps> = ({
  theme = 'auto',
  redirectTo,
  onSuccess,
  onError,
  methods = ['google', 'apple', 'email', 'phone'],
  className = '',
  title,
  description,
  showBackButton = true,
  enableGeolocation = true,
  autoRedirect = true
}) => {
  const { login, isLoading: authLoading } = useAuth();
  const { geolocation, isLoading: geoLoading } = useGeolocation();
  
  // 내부 상태
  const [mode, setMode] = useState<LoginFormMode>('select');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // 이메일 로그인 상태
  const [email, setEmail] = useState('');
  
  // 전화번호 로그인 상태  
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [phoneNumber, setPhoneNumber] = useState('');

  // URL 파라미터에서 모드 읽기 (옵션)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlMode = urlParams.get('mode') as LoginFormMode;
      if (methods.includes(urlMode as LoginMethod)) {
        setMode(urlMode);
      }
    }
  }, [methods]);

  // 브라우저 히스토리 처리
  useEffect(() => {
    const handlePopstate = () => {
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        const urlMode = urlParams.get('mode') as LoginFormMode;
        if (urlMode === 'email' || urlMode === 'phone') {
          setMode(urlMode);
        } else {
          setMode('select');
        }
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', handlePopstate);
      return () => window.removeEventListener('popstate', handlePopstate);
    }
  }, []);

  // 모드 변경 함수
  const changeMode = (newMode: LoginFormMode) => {
    setMode(newMode);
    setError('');
    
    if (typeof window !== 'undefined' && autoRedirect) {
      if (newMode === 'select') {
        window.history.pushState({}, '', window.location.pathname);
      } else {
        window.history.pushState({}, '', `${window.location.pathname}?mode=${newMode}`);
      }
    }
  };

  // 통합 로그인 핸들러
  const handleLogin = async (method: LoginMethod, options?: any) => {
    setIsLoading(true);
    setError('');

    try {
      await login(method, options);
      
      // 성공 콜백 실행
      if (onSuccess) {
        // useAuth에서 사용자 정보를 가져와야 하므로 약간의 지연 후 실행
        setTimeout(() => {
          onSuccess({
            sub: '', // 실제 사용자 정보는 useAuth에서 관리
            email: options?.email,
            name: '',
          } as User);
        }, 100);
      }

      // 자동 리다이렉트
      if (autoRedirect && redirectTo && typeof window !== 'undefined') {
        window.location.href = redirectTo;
      } else if (autoRedirect && typeof window !== 'undefined') {
        window.location.href = '/dashboard';
      }

    } catch (err) {
      const error = err instanceof Error ? err : new Error('로그인 중 오류가 발생했습니다.');
      console.error('❌ Login error:', error);
      setError(error.message);
      
      if (onError) {
        onError(error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // OAuth 로그인 핸들러
  const handleOAuthLogin = (method: 'google' | 'apple') => {
    return handleLogin(method);
  };

  // 이메일 로그인 핸들러
  const handleEmailLogin = () => {
    if (!email.trim()) {
      setError('이메일을 입력해주세요.');
      return;
    }
    return handleLogin('email', { email: email.trim() });
  };

  // 전화번호 로그인 핸들러
  const handlePhoneLogin = () => {
    if (!phoneNumber.trim()) {
      setError('전화번호를 입력해주세요.');
      return;
    }

    if (!validatePhoneNumber(phoneNumber, selectedCountry)) {
      setError(`올바른 ${selectedCountry.name} 전화번호를 입력해주세요.`);
      return;
    }

    const internationalNumber = getInternationalPhoneNumber(phoneNumber, selectedCountry);
    return handleLogin('phone', { 
      phoneNumber: internationalNumber, 
      country: selectedCountry.code 
    });
  };

  // 국가 변경 핸들러
  const handleCountryChange = (countryCode: string) => {
    const country = countries.find(c => c.code === countryCode);
    if (country) {
      setSelectedCountry(country);
      setPhoneNumber('');
      setError('');
    }
  };

  // 로딩 상태 체크
  const isCurrentlyLoading = authLoading || isLoading || (enableGeolocation && geoLoading);

  // 로딩 상태일 때
  if (isCurrentlyLoading && mode === 'select') {
    return (
      <Card className={`w-full max-w-md mx-auto ${className}`}>
        <CardContent className="flex items-center justify-center p-8">
          <div className="flex items-center gap-2">
            <LoadingSpinner size="sm" />
            <span>
              {authLoading ? 'Web3Auth 초기화 중...' : 
               geoLoading ? '지역 확인 중...' : 
               '로그인 중...'}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 이메일 입력 모드
  if (mode === 'email' && methods.includes('email')) {
    return (
      <Card className={`w-full max-w-md mx-auto ${className}`}>
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2">
            {showBackButton && (
              <button
                onClick={() => changeMode('select')}
                className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted"
                disabled={isLoading}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <CardTitle className="text-xl">
              {title || '이메일로 로그인'}
            </CardTitle>
          </div>
          <CardDescription>
            {description || '이메일 주소를 입력하면 인증 링크를 보내드립니다.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <EmailInput
            email={email}
            onEmailChange={setEmail}
            disabled={isLoading}
            error={error}
          />
          <LoginButton
            type="email"
            onClick={handleEmailLogin}
            isLoading={isLoading}
            disabled={!email.trim()}
          >
            {isLoading ? '로그인 중...' : '이메일로 로그인'}
          </LoginButton>
        </CardContent>
      </Card>
    );
  }

  // 전화번호 입력 모드
  if (mode === 'phone' && methods.includes('phone')) {
    return (
      <Card className={`w-full max-w-md mx-auto ${className}`}>
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2">
            {showBackButton && (
              <button
                onClick={() => changeMode('select')}
                className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted"
                disabled={isLoading}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <CardTitle className="text-xl">
              {title || '전화번호로 로그인'}
            </CardTitle>
          </div>
          <CardDescription>
            {description || '국가를 선택하고 전화번호를 입력하면 인증번호를 발송해드립니다.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <PhoneInput
            selectedCountry={selectedCountry}
            phoneNumber={phoneNumber}
            onCountryChange={handleCountryChange}
            onPhoneChange={setPhoneNumber}
            disabled={isLoading}
            error={error}
          />
          <LoginButton
            type="phone"
            onClick={handlePhoneLogin}
            isLoading={isLoading}
            disabled={!phoneNumber.trim()}
          >
            {isLoading ? '로그인 중...' : '전화번호로 로그인'}
          </LoginButton>
        </CardContent>
      </Card>
    );
  }

  // 메인 로그인 선택 화면
  return (
    <Card className={`w-full max-w-md mx-auto ${className}`}>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl text-center">
          {title || '로그인'}
        </CardTitle>
        <CardDescription className="text-center">
          {description || '원하는 방식을 선택해서 로그인하세요'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* 한국 사용자일 때는 전화번호 로그인을 최상단에 표시 */}
        {enableGeolocation && geolocation?.isKorea && methods.includes('phone') && (
          <LoginButton
            type="phone"
            onClick={() => changeMode('phone')}
            isLoading={isLoading}
            disabled={isLoading}
          >
            전화번호로 로그인
          </LoginButton>
        )}

        {/* 이메일 로그인 */}
        {methods.includes('email') && (
          <LoginButton
            type="email"
            onClick={() => changeMode('email')}
            isLoading={isLoading}
            disabled={isLoading}
          >
            이메일로 로그인
          </LoginButton>
        )}

        {/* 구분선 (소셜 로그인이 있는 경우에만) */}
        {(methods.includes('google') || methods.includes('apple')) && (
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                또는
              </span>
            </div>
          </div>
        )}

        {/* 구글 로그인 */}
        {methods.includes('google') && (
          <LoginButton
            type="google"
            onClick={() => handleOAuthLogin('google')}
            isLoading={isLoading}
            disabled={isLoading}
          >
            구글로 로그인
          </LoginButton>
        )}

        {/* Apple 로그인 */}
        {methods.includes('apple') && (
          <LoginButton
            type="apple"
            onClick={() => handleOAuthLogin('apple')}
            isLoading={isLoading}
            disabled={isLoading}
          >
            Apple로 로그인
          </LoginButton>
        )}

        {/* 에러 표시 */}
        {error && (
          <div className="text-sm text-red-600 text-center mt-2">
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AutoLoginForm;