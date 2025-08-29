import { cookies } from 'next/headers';
import { JWTManager, AuthSession, JWT_COOKIE_NAME, Web3AuthUser } from './jwt';

export async function getServerSession(): Promise<AuthSession> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(JWT_COOKIE_NAME)?.value;

    if (!token) {
      console.log('🔍 No JWT token found in server cookies');
      return { user: {} as Web3AuthUser, isAuthenticated: false };
    }

    const user = JWTManager.validateAndDecodeToken(token);
    
    if (!user) {
      console.log('❌ Invalid JWT token found in server cookies');
      return { user: {} as Web3AuthUser, isAuthenticated: false };
    }

    console.log('✅ Valid JWT token found on server:', { sub: user.sub, email: user.email });
    return { user, isAuthenticated: true };
  } catch (error) {
    console.error('❌ Error getting server session:', error);
    return { user: {} as Web3AuthUser, isAuthenticated: false };
  }
}

// 서버에서만 사용되는 강화된 인증 확인
export async function getAuthenticatedSession(): Promise<AuthSession | null> {
  const session = await getServerSession();
  return session.isAuthenticated ? session : null;
}

// 서버에서 인증이 필요한 페이지를 위한 유틸리티
export async function requireServerAuth(): Promise<AuthSession> {
  const session = await getServerSession();
  if (!session.isAuthenticated) {
    throw new Error('Server authentication required');
  }
  return session;
}