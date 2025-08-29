// 메인 인증 시스템 exports
export { AuthProvider, useAuth } from './AuthContext';
export type { User, LoginMethod, AuthState, AuthActions, AuthContextType } from './AuthContext';

// 기존 JWT 관련 exports (호환성을 위해 유지)
export { JWTManager, ClientJWT, JWT_COOKIE_NAME } from './jwt';
export type { Web3AuthUser, AuthSession } from './jwt';

// 기존 서버 관련 exports (호환성을 위해 유지)
export { getServerSession, getAuthenticatedSession, requireServerAuth } from './server';

// 사용자 식별자 관련 exports (호환성을 위해 유지)
export * from './userIdentifier';