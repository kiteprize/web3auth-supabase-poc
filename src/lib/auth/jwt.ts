import jwt from 'jsonwebtoken';

export interface Web3AuthUser {
  sub: string;
  email?: string;
  name?: string;
  picture?: string;
  verifier?: string;
  verifierId?: string;
  iat: number;
  exp: number;
}

export interface AuthSession {
  user: Web3AuthUser;
  isAuthenticated: boolean;
}

export const JWT_COOKIE_NAME = 'web3auth_jwt';

export class JWTManager {
  private static secret = process.env.JWT_SECRET || 'fallback-secret-key';

  static validateAndDecodeToken(token: string): Web3AuthUser | null {
    try {
      const decoded = jwt.verify(token, this.secret) as Web3AuthUser;
      
      // Check if token is expired
      if (decoded.exp && Date.now() >= decoded.exp * 1000) {
        console.warn('JWT token has expired');
        return null;
      }

      return decoded;
    } catch (error) {
      console.error('JWT validation failed:', error);
      return null;
    }
  }

  static createToken(payload: Partial<Web3AuthUser>): string {
    const now = Math.floor(Date.now() / 1000);
    const tokenPayload: Web3AuthUser = {
      sub: payload.sub || '',
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
      verifier: payload.verifier,
      verifierId: payload.verifierId,
      iat: now,
      exp: now + (24 * 60 * 60), // 24 hours
    };

    return jwt.sign(tokenPayload, this.secret);
  }
}

// Client-side utilities
export const ClientJWT = {
  setToken: (token: string) => {
    if (typeof document !== 'undefined') {
      document.cookie = `${JWT_COOKIE_NAME}=${token}; path=/; max-age=${24 * 60 * 60}; secure; samesite=strict`;
    }
  },

  removeToken: () => {
    if (typeof document !== 'undefined') {
      document.cookie = `${JWT_COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    }
  },

  getToken: (): string | null => {
    if (typeof document === 'undefined') return null;
    
    const cookies = document.cookie.split(';');
    const tokenCookie = cookies.find(cookie => 
      cookie.trim().startsWith(`${JWT_COOKIE_NAME}=`)
    );
    
    return tokenCookie ? tokenCookie.split('=')[1] : null;
  },

  decodeToken: (token: string): Web3AuthUser | null => {
    try {
      // Simple JWT decode without verification (client-side only for reading payload)
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      return JSON.parse(jsonPayload) as Web3AuthUser;
    } catch (error) {
      console.error('Failed to decode JWT token:', error);
      return null;
    }
  }
};