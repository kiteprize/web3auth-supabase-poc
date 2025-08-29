"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useWeb3Auth } from "@web3auth/modal/react";
import { AUTH_CONNECTION, WALLET_CONNECTORS } from "@web3auth/modal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, LoadingSpinner } from "@/components/atoms";
import { LoginButton, EmailInput, PhoneInput } from "@/components/molecules";
import { useGeolocation } from "@/hooks/useGeolocation";
import { countries, getInternationalPhoneNumber, validatePhoneNumber, type Country } from "@/lib/countries";
import { ArrowLeft } from "lucide-react";

type LoginMode = "select" | "email" | "phone";

interface LoginFormProps {
  onLoginSuccess?: () => void;
}

export const LoginForm = ({ onLoginSuccess }: LoginFormProps) => {
  const { web3Auth } = useWeb3Auth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { geolocation, isLoading: geoLoading } = useGeolocation();
  
  const [mode, setMode] = useState<LoginMode>("select");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [web3AuthReady, setWeb3AuthReady] = useState(false);
  
  // Email form state
  const [email, setEmail] = useState("");
  
  // Phone form state
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [phoneNumber, setPhoneNumber] = useState("");

  // Web3Auth 준비 상태 모니터링
  useEffect(() => {
    const checkWeb3AuthReady = async () => {
      console.log('🔍 Web3Auth readiness check started:', { 
        web3AuthExists: !!web3Auth, 
        web3AuthReady,
        isLoading 
      });

      if (web3Auth) {
        console.log('🔍 Detailed Web3Auth state:', { 
          connected: web3Auth.connected, 
          status: web3Auth.status,
          provider: !!web3Auth.provider,
          ready: web3Auth.ready
        });
        
        try {
          // Web3Auth 초기화 대기
          if (!web3Auth.ready) {
            console.log('⏳ Web3Auth not ready, waiting for init...');
            await new Promise(resolve => setTimeout(resolve, 500));
          }
          
          // 더 정확한 준비 상태 확인
          const isReady = web3Auth.ready || web3Auth.status === 'ready' || web3Auth.status === 'connected';
          console.log('✅ Web3Auth readiness determined:', { isReady, ready: web3Auth.ready, status: web3Auth.status });
          setWeb3AuthReady(isReady);
          
          if (!isReady) {
            console.log('⏳ Web3Auth still not ready, will retry...');
            // 최대 3초 대기 후 강제로 ready 설정
            const timeout = setTimeout(() => {
              console.log('⚠️ Forcing Web3Auth ready state after timeout');
              setWeb3AuthReady(true);
            }, 3000);

            return () => clearTimeout(timeout);
          }
        } catch (error) {
          console.log('❌ Web3Auth readiness check error:', error);
          setWeb3AuthReady(true);
        }
      } else {
        console.log('❌ Web3Auth instance not available, retrying...');
        setWeb3AuthReady(false);
        
        // Web3Auth 인스턴스가 없으면 1초 후 재시도
        const retryTimeout = setTimeout(() => {
          console.log('🔄 Retrying Web3Auth readiness check...');
        }, 1000);
        
        return () => clearTimeout(retryTimeout);
      }
    };

    checkWeb3AuthReady();
  }, [web3Auth]);

  // URL 파라미터에서 로그인 모드 읽기
  useEffect(() => {
    const loginMode = searchParams.get("mode") as LoginMode;
    if (loginMode === "email" || loginMode === "phone") {
      setMode(loginMode);
    } else {
      setMode("select");
    }
  }, [searchParams]);

  // 브라우저 뒤로가기/앞으로가기 처리
  useEffect(() => {
    const handlePopstate = () => {
      const loginMode = new URLSearchParams(window.location.search).get("mode") as LoginMode;
      if (loginMode === "email" || loginMode === "phone") {
        setMode(loginMode);
      } else {
        setMode("select");
      }
    };

    window.addEventListener('popstate', handlePopstate);
    return () => window.removeEventListener('popstate', handlePopstate);
  }, []);

  const changeMode = (newMode: LoginMode) => {
    setMode(newMode);
    setError("");
    if (newMode === "select") {
      router.push("/");
    } else {
      router.push(`/?mode=${newMode}`);
    }
  };

  const handleOAuthLogin = async (authConnection: typeof AUTH_CONNECTION[keyof typeof AUTH_CONNECTION]) => {
    console.log('🔐 OAuth Login attempt started:', { 
      authConnection, 
      web3AuthAvailable: !!web3Auth, 
      web3AuthConnected: web3Auth?.connected,
      web3AuthReady,
      web3AuthStatus: web3Auth?.status,
      web3AuthReadyProperty: web3Auth?.ready,
      isLoading,
      currentError: error 
    });
    
    if (!web3Auth) {
      console.error('❌ Web3Auth instance is null during login attempt');
      setError("Web3Auth가 초기화되지 않았습니다. 페이지를 새로고침해주세요.");
      return;
    }

    // Web3Auth ready 상태 강제 확인
    if (!web3Auth.ready && web3Auth.status !== 'ready' && web3Auth.status !== 'connected') {
      console.error('❌ Web3Auth is not ready during login attempt:', {
        ready: web3Auth.ready,
        status: web3Auth.status,
        connected: web3Auth.connected
      });
      setError("Web3Auth가 아직 준비되지 않았습니다. 잠시 후 다시 시도해주세요.");
      return;
    }
    
    setIsLoading(true);
    setError("");
    sessionStorage.setItem('web3auth_return_url', window.location.href);
    
    try {
      console.log('🚀 Starting Web3Auth connectTo with:', {
        connector: WALLET_CONNECTORS.AUTH,
        authConnection,
        web3AuthStatus: web3Auth.status,
        web3AuthReady: web3Auth.ready,
        web3AuthConnected: web3Auth.connected,
        hasProvider: !!web3Auth.provider
      });
      
      // connectTo 호출 전 추가 대기
      if (!web3Auth.ready) {
        console.log('⏳ Waiting additional time for Web3Auth initialization...');
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      console.log('🔥 Calling web3Auth.connectTo now...');
      const result = await web3Auth.connectTo(WALLET_CONNECTORS.AUTH, { 
        authConnection 
      });
      
      console.log('✅ Web3Auth connection successful!', {
        result,
        connected: web3Auth.connected,
        provider: !!web3Auth.provider
      });
      
      onLoginSuccess?.();
    } catch (error: unknown) {
      console.error("❌ OAuth login error details:", {
        error,
        errorName: error instanceof Error ? error.name : undefined,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        errorStack: error instanceof Error ? error.stack : undefined,
        web3AuthStatus: web3Auth?.status,
        web3AuthReady: web3Auth?.ready
      });
      
      if (error instanceof Error) {
        if (error.message.includes('User closed the modal')) {
          setError("로그인이 취소되었습니다.");
        } else if (error.message.includes('Failed to fetch')) {
          setError("네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.");
        } else {
          setError(`로그인 오류: ${error.message}`);
        }
      } else {
        setError("로그인 중 알 수 없는 오류가 발생했습니다.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!email.trim()) {
      setError("이메일을 입력해주세요.");
      return;
    }
    
    if (!web3Auth) {
      setError("Web3Auth가 초기화되지 않았습니다.");
      return;
    }

    setIsLoading(true);
    setError("");
    sessionStorage.setItem('web3auth_return_url', window.location.href);

    try {
      await web3Auth!.connectTo(WALLET_CONNECTORS.AUTH, {
        authConnection: AUTH_CONNECTION.EMAIL_PASSWORDLESS,
        loginHint: email,
      });
      onLoginSuccess?.();
    } catch (error: unknown) {
      console.error("Email login error:", error);
      setError(error instanceof Error ? error.message : "로그인 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneLogin = async () => {
    if (!phoneNumber.trim()) {
      setError("전화번호를 입력해주세요.");
      return;
    }

    if (!validatePhoneNumber(phoneNumber, selectedCountry)) {
      setError(`올바른 ${selectedCountry.name} 전화번호를 입력해주세요.`);
      return;
    }

    if (!web3Auth) {
      setError("Web3Auth가 초기화되지 않았습니다.");
      return;
    }

    setIsLoading(true);
    setError("");
    sessionStorage.setItem('web3auth_return_url', window.location.href);

    try {
      const internationalNumber = getInternationalPhoneNumber(phoneNumber, selectedCountry);
      await web3Auth!.connectTo(WALLET_CONNECTORS.AUTH, {
        authConnection: AUTH_CONNECTION.SMS_PASSWORDLESS,
        loginHint: internationalNumber,
      });
      onLoginSuccess?.();
    } catch (error: unknown) {
      console.error("Phone login error:", error);
      if (error instanceof Error) {
        if (error.message.includes("Please enter the phone number in the following format")) {
          setError(`전화번호 형식 오류: Web3Auth 요구 형식은 +국가코드-전화번호 입니다. (예: +82-1012345678)`);
        } else if (error.message.includes("Invalid phone number")) {
          setError("유효하지 않은 전화번호입니다. 다시 확인해주세요.");
        } else {
          setError(`로그인 오류: ${error.message}`);
        }
      } else {
        setError("로그인 중 알 수 없는 오류가 발생했습니다.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCountryChange = (countryCode: string) => {
    const country = countries.find(c => c.code === countryCode);
    if (country) {
      setSelectedCountry(country);
      setPhoneNumber("");
      setError("");
    }
  };

  if (!web3Auth || !web3AuthReady || geoLoading) {
    return (
      <Card className='w-full max-w-md mx-auto'>
        <CardContent className='flex items-center justify-center p-8'>
          <div className='flex items-center gap-2'>
            <LoadingSpinner size="sm" />
            <span>
              {!web3Auth 
                ? 'Web3Auth 로드 중...' 
                : !web3AuthReady 
                  ? 'Web3Auth 초기화 중...' 
                  : '지역 확인 중...'}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Email Form
  if (mode === "email") {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <button
              onClick={() => changeMode("select")}
              className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <CardTitle className="text-xl">이메일로 로그인</CardTitle>
          </div>
          <CardDescription>
            이메일 주소를 입력하면 인증 링크를 보내드립니다.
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
            {isLoading ? "로그인 중..." : "이메일로 로그인"}
          </LoginButton>
        </CardContent>
      </Card>
    );
  }

  // Phone Form
  if (mode === "phone") {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <button
              onClick={() => changeMode("select")}
              className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <CardTitle className="text-xl">전화번호로 로그인</CardTitle>
          </div>
          <CardDescription>
            국가를 선택하고 전화번호를 입력하면 인증번호를 발송해드립니다.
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
            {isLoading ? "로그인 중..." : "전화번호로 로그인"}
          </LoginButton>
        </CardContent>
      </Card>
    );
  }

  // Main Login Selection
  return (
    <Card className='w-full max-w-md mx-auto'>
      <CardHeader className='space-y-1'>
        <CardTitle className='text-2xl text-center'>로그인</CardTitle>
        <CardDescription className='text-center'>
          원하는 방식을 선택해서 로그인하세요
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-3'>
        {/* 한국 사용자일 때는 전화번호 로그인을 최상단에 표시 */}
        {geolocation?.isKorea && (
          <LoginButton
            type="phone"
            onClick={() => changeMode("phone")}
            isLoading={isLoading}
          >
            전화번호로 로그인
          </LoginButton>
        )}

        <LoginButton
          type="email"
          onClick={() => changeMode("email")}
          isLoading={isLoading}
        >
          이메일로 로그인
        </LoginButton>

        <div className='relative'>
          <div className='absolute inset-0 flex items-center'>
            <span className='w-full border-t' />
          </div>
          <div className='relative flex justify-center text-xs uppercase'>
            <span className='bg-background px-2 text-muted-foreground'>
              또는
            </span>
          </div>
        </div>

        <LoginButton
          type="google"
          onClick={() => handleOAuthLogin(AUTH_CONNECTION.GOOGLE)}
          isLoading={isLoading}
        >
          구글로 로그인
        </LoginButton>

        <LoginButton
          type="apple"
          onClick={() => handleOAuthLogin(AUTH_CONNECTION.APPLE)}
          isLoading={isLoading}
        >
          Apple로 로그인
        </LoginButton>
      </CardContent>
    </Card>
  );
};