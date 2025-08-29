// 메인 인증 컴포넌트 exports
export { default as AutoLoginForm } from './AutoLoginForm';
export type { AutoLoginFormProps, LoginFormTheme, LoginFormMode } from './AutoLoginForm';

export { default as AuthGuard, ProtectedRoute, PublicRoute, useAuthCondition } from './AuthGuard';
export { Authenticated, Unauthenticated, Loading } from './AuthGuard';
export type { AuthGuardProps } from './AuthGuard';

// 편의를 위한 re-exports
export { useAuth, AuthProvider } from '@/lib/auth/AuthContext';
export type { User, LoginMethod } from '@/lib/auth/AuthContext';