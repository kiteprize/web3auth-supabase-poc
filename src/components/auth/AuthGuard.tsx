"use client";

import React, { ReactNode } from 'react';
import { useAuth } from '@/lib/auth/AuthContext';
import { LoadingSpinner } from '@/components/atoms';

export interface AuthGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
  loadingComponent?: ReactNode;
  showLoginForm?: boolean;
  redirectTo?: string;
}

export interface AuthGuardCompoundComponents {
  Authenticated: React.FC<{ children: ReactNode; fallback?: ReactNode }>;
  Unauthenticated: React.FC<{ children: ReactNode; fallback?: ReactNode }>;
  Loading: React.FC<{ children: ReactNode }>;
}

// 기본 AuthGuard 컴포넌트
export const AuthGuard: React.FC<AuthGuardProps> & AuthGuardCompoundComponents = ({ 
  children, 
  fallback,
  loadingComponent,
  showLoginForm = false,
  redirectTo
}) => {
  const { isAuthenticated, isLoading } = useAuth();

  // 로딩 중일 때
  if (isLoading) {
    if (loadingComponent) {
      return <>{loadingComponent}</>;
    }
    
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="flex items-center gap-2">
          <LoadingSpinner size="sm" />
          <span>인증 확인 중...</span>
        </div>
      </div>
    );
  }

  // 인증되지 않은 경우
  if (!isAuthenticated) {
    if (fallback) {
      return <>{fallback}</>;
    }

    if (showLoginForm) {
      // 동적 import를 사용하여 순환 의존성 방지
      const LazyAutoLoginForm = React.lazy(() => import('./AutoLoginForm'));
      return (
        <React.Suspense fallback={<div className="flex items-center justify-center min-h-[200px]">로딩 중...</div>}>
          <LazyAutoLoginForm redirectTo={redirectTo} />
        </React.Suspense>
      );
    }

    return null;
  }

  // 인증된 경우
  return <>{children}</>;
};

// Authenticated 컴포넌트 - 인증된 사용자만 볼 수 있는 컨텐츠
const Authenticated: React.FC<{ children: ReactNode; fallback?: ReactNode }> = ({ 
  children, 
  fallback = null 
}) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; // 로딩 중에는 아무것도 표시하지 않음
  }

  return isAuthenticated ? <>{children}</> : <>{fallback}</>;
};

// Unauthenticated 컴포넌트 - 인증되지 않은 사용자만 볼 수 있는 컨텐츠
const Unauthenticated: React.FC<{ children: ReactNode; fallback?: ReactNode }> = ({ 
  children, 
  fallback = null 
}) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; // 로딩 중에는 아무것도 표시하지 않음
  }

  return !isAuthenticated ? <>{children}</> : <>{fallback}</>;
};

// Loading 컴포넌트 - 로딩 중일 때만 표시되는 컨텐츠
const Loading: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isLoading } = useAuth();

  return isLoading ? <>{children}</> : null;
};

// Compound components 할당
AuthGuard.Authenticated = Authenticated;
AuthGuard.Unauthenticated = Unauthenticated;
AuthGuard.Loading = Loading;

export default AuthGuard;

// 편의를 위한 개별 export
export { Authenticated, Unauthenticated, Loading };

// 추가 유틸리티 컴포넌트들
export const ProtectedRoute: React.FC<{
  children: ReactNode;
  redirectTo?: string;
  showLoginForm?: boolean;
}> = ({ children, redirectTo = '/login', showLoginForm = true }) => {
  return (
    <AuthGuard 
      fallback={showLoginForm ? null : null}
      redirectTo={redirectTo}
      showLoginForm={showLoginForm}
    >
      {children}
    </AuthGuard>
  );
};

export const PublicRoute: React.FC<{
  children: ReactNode;
  redirectTo?: string;
}> = ({ children, redirectTo = '/dashboard' }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="flex items-center gap-2">
          <LoadingSpinner size="sm" />
          <span>인증 확인 중...</span>
        </div>
      </div>
    );
  }

  // 이미 인증된 사용자는 리다이렉트
  if (isAuthenticated && typeof window !== 'undefined') {
    window.location.href = redirectTo;
    return null;
  }

  return <>{children}</>;
};

// 조건부 렌더링을 위한 유틸리티 훅
export const useAuthCondition = () => {
  const { isAuthenticated, isLoading, user } = useAuth();

  return {
    isAuthenticated,
    isLoading,
    user,
    // 편의 함수들
    showForAuth: (component: ReactNode) => isAuthenticated ? component : null,
    showForUnauth: (component: ReactNode) => !isAuthenticated ? component : null,
    showWhileLoading: (component: ReactNode) => isLoading ? component : null,
  };
};