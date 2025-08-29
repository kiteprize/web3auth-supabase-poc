"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { useWeb3Auth } from "@web3auth/modal/react";
import { AUTH_CONNECTION, WALLET_CONNECTORS } from "@web3auth/modal";
import { createSupabaseClient } from "@/lib/supabase/client";
import { generateUserIdentifier, generateSearchConditions, logUserIdentification } from "@/lib/auth/userIdentifier";

export interface User {
  sub: string;
  email?: string;
  name?: string;
  picture?: string;
  verifier?: string;
  verifierId?: string;
}

export type LoginMethod = 'google' | 'apple' | 'email' | 'phone';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  address: string;
}

export interface AuthActions {
  login: (method: LoginMethod, options?: { email?: string; phoneNumber?: string; country?: string }) => Promise<void>;
  logout: () => Promise<void>;
  getBalance: () => Promise<string>;
  refreshAuth: () => Promise<void>;
}

export type AuthContextType = AuthState & AuthActions;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { web3Auth, provider } = useWeb3Auth();
  
  // State
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [address, setAddress] = useState("");
  const [isExplicitLogout, setIsExplicitLogout] = useState(false);

  // 서버 인증 상태 확인
  const checkServerAuth = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/check');
      if (response.ok) {
        const { isAuthenticated: serverAuth, user: serverUser } = await response.json();
        if (serverAuth && serverUser) {
          console.log('✅ Server authentication confirmed');
          setUser(serverUser);
          setIsAuthenticated(true);
          return true;
        }
      }
    } catch (error) {
      console.error('❌ Server auth check failed:', error);
    }
    return false;
  }, []);

  // 사용자 프로필 Supabase 동기화
  const syncUserProfile = useCallback(async (userInfo: any) => {
    if (!userInfo) return;

    try {
      const supabase = createSupabaseClient();
      const userId = logUserIdentification(userInfo, 'sync');
      const searchConditions = generateSearchConditions(userInfo);
      
      // 기존 프로필 찾기
      let existingProfile = null;
      for (const condition of searchConditions) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .match(condition)
          .single();
        
        if (!error && data) {
          existingProfile = data;
          console.log('✅ Found existing profile:', { condition, profileId: data.id });
          break;
        }
      }
      
      if (existingProfile) {
        // 기존 프로필 업데이트
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            web3auth_user_id: userId,
            email: userInfo.email,
            name: userInfo.name,
            avatar_url: userInfo.profileImage,
            verifier: userInfo.verifier,
            verifier_id: userInfo.verifierId,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingProfile.id);
        
        if (updateError) {
          console.error('❌ Error updating user profile:', updateError);
        } else {
          console.log('✅ Profile updated successfully');
        }
      } else {
        // 새 프로필 생성
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            web3auth_user_id: userId,
            email: userInfo.email,
            name: userInfo.name,
            avatar_url: userInfo.profileImage,
            verifier: userInfo.verifier,
            verifier_id: userInfo.verifierId,
          });
        
        if (insertError) {
          console.error('❌ Error creating user profile:', insertError);
        } else {
          console.log('✅ New profile created successfully');
        }
      }
    } catch (error) {
      console.error('❌ Error syncing user profile:', error);
    }
  }, []);

  // JWT 토큰 저장
  const storeAuthToken = useCallback(async (userInfo: any) => {
    const userId = generateUserIdentifier(userInfo);
    
    const tokenPayload = {
      sub: userId,
      email: userInfo.email,
      name: userInfo.name,
      picture: userInfo.profileImage,
      verifier: userInfo.verifier,
      verifierId: userInfo.verifierId,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60),
    };
    
    const response = await fetch('/api/auth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ web3authToken: 'mock', userInfo: tokenPayload }),
    });

    if (!response.ok) {
      throw new Error('Failed to store authentication token');
    }

    console.log('✅ Auth token stored successfully');
  }, []);

  // Web3Auth 초기화 및 상태 동기화
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      if (!mounted) return;

      try {
        // 명시적 로그아웃 중이면 자동 로그인 방지
        if (isExplicitLogout) {
          console.log('🚫 Explicit logout in progress, skipping auto-login');
          setIsAuthenticated(false);
          setUser(null);
          setAddress("");
          setIsLoading(false);
          return;
        }

        // 1. 서버 인증 상태 우선 확인
        const hasServerAuth = await checkServerAuth();
        
        // 2. Web3Auth 연결 상태 확인
        if (web3Auth && web3Auth.connected && provider) {
          console.log('🔗 Web3Auth connected');
          
          const userInfo = await web3Auth.getUserInfo();
          if (!mounted) return;

          const userObj = {
            sub: generateUserIdentifier(userInfo),
            email: userInfo.email,
            name: userInfo.name,
            picture: userInfo.profileImage,
            verifier: userInfo.verifier,
            verifierId: userInfo.verifierId,
          };

          // 서버 인증이 없으면 토큰 저장
          if (!hasServerAuth) {
            console.log('🔐 Storing new auth token...');
            
            // 즉시 UI 상태 업데이트 (빠른 피드백)
            setIsAuthenticated(true);
            setUser(userObj);
            
            // 백그라운드에서 토큰 저장
            await storeAuthToken(userInfo);
            console.log('✅ Auth token stored successfully');
            
            // Supabase 프로필 동기화 (백그라운드)
            syncUserProfile(userInfo);
            
          } else {
            // 이미 서버 인증이 있는 경우
            setIsAuthenticated(true);
            setUser(userObj);
            
            // Supabase 프로필 동기화 (백그라운드)
            syncUserProfile(userInfo);
          }

          // 지갑 주소 가져오기
          try {
            const accounts = await provider.request({
              method: "eth_accounts",
            }) as string[];
            if (accounts && accounts.length > 0 && mounted) {
              setAddress(accounts[0]);
            }
          } catch (error) {
            console.error('Error fetching wallet address:', error);
          }

        } else if (hasServerAuth) {
          // 서버에는 인증이 있지만 Web3Auth가 연결되지 않은 경우
          console.log('🔄 Server authenticated but Web3Auth not connected - clearing server state');
          await fetch('/api/auth/token', { method: 'DELETE' });
          setIsAuthenticated(false);
          setUser(null);
          setAddress("");
        } else {
          // 인증되지 않은 상태
          console.log('❌ No authentication found');
          setIsAuthenticated(false);
          setUser(null);
          setAddress("");
        }
      } catch (error) {
        console.error('❌ Auth initialization error:', error);
        setIsAuthenticated(false);
        setUser(null);
        setAddress("");
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      mounted = false;
    };
  }, [web3Auth, provider, checkServerAuth, storeAuthToken, syncUserProfile, isExplicitLogout]);

  // 로그인 함수
  const login = useCallback(async (method: LoginMethod, options?: { email?: string; phoneNumber?: string; country?: string }) => {
    if (!web3Auth) {
      throw new Error('Web3Auth not initialized');
    }

    // 로그인 시작 시 명시적 로그아웃 상태 해제
    setIsExplicitLogout(false);
    setIsLoading(true);

    try {
      let authConnection;
      let loginHint;

      switch (method) {
        case 'google':
          authConnection = AUTH_CONNECTION.GOOGLE;
          break;
        case 'apple':
          authConnection = AUTH_CONNECTION.APPLE;
          break;
        case 'email':
          if (!options?.email) {
            throw new Error('Email is required for email login');
          }
          authConnection = AUTH_CONNECTION.EMAIL_PASSWORDLESS;
          loginHint = options.email;
          break;
        case 'phone':
          if (!options?.phoneNumber || !options?.country) {
            throw new Error('Phone number and country are required for phone login');
          }
          authConnection = AUTH_CONNECTION.SMS_PASSWORDLESS;
          loginHint = options.phoneNumber;
          break;
        default:
          throw new Error(`Unsupported login method: ${method}`);
      }

      console.log('🚀 Starting login with method:', method);

      await web3Auth.connectTo(WALLET_CONNECTORS.AUTH, { 
        authConnection,
        ...(loginHint && { loginHint })
      });

      console.log('✅ Login successful');
      
      // 상태는 useEffect에서 자동으로 업데이트됨
    } catch (error) {
      console.error('❌ Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [web3Auth]);

  // 로그아웃 함수
  const logout = useCallback(async () => {
    if (!web3Auth) {
      console.log("web3Auth not initialized yet");
      return;
    }
    
    try {
      console.log('🔓 Starting complete logout process...');
      
      // 1. 명시적 로그아웃 상태 설정 (자동 재로그인 방지)
      setIsExplicitLogout(true);
      setIsLoading(true);
      
      // 2. 상태를 즉시 초기화 (UI 반응성 향상)
      setIsAuthenticated(false);
      setUser(null);
      setAddress("");
      
      // 3. 서버 토큰 먼저 삭제
      console.log('🗑️ Clearing server token...');
      await fetch('/api/auth/token', { method: 'DELETE' });
      console.log('✅ Server token cleared');
      
      // 4. Web3Auth 로그아웃 (자동 재로그인 방지)
      console.log('🔄 Logging out from Web3Auth...');
      await web3Auth.logout();
      console.log('✅ Web3Auth logout completed');
      
      console.log('✅ Complete logout finished');
      
    } catch (error) {
      console.error("❌ Logout error:", error);
      // 에러가 발생해도 상태는 확실히 초기화
      setIsAuthenticated(false);
      setUser(null);
      setAddress("");
      setIsExplicitLogout(true);
      
      // 서버 토큰은 반드시 삭제
      try {
        await fetch('/api/auth/token', { method: 'DELETE' });
      } catch (tokenError) {
        console.error('❌ Error clearing server token:', tokenError);
      }
    } finally {
      setIsLoading(false);
      
      // 짧은 지연 후 홈페이지로 리다이렉트
      setTimeout(() => {
        if (typeof window !== 'undefined') {
          console.log('🔄 Redirecting to home page...');
          window.location.href = '/';
        }
      }, 500);
    }
  }, [web3Auth]);

  // 잔액 조회 함수
  const getBalance = useCallback(async (): Promise<string> => {
    if (!provider || !address) return "0";
    
    try {
      const balance = await provider.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      }) as string;
      
      const ethBalance = parseInt(balance, 16) / Math.pow(10, 18);
      return ethBalance.toFixed(6);
    } catch (error) {
      console.error("Error fetching balance:", error);
      return "0";
    }
  }, [provider, address]);

  // 인증 상태 새로고침
  const refreshAuth = useCallback(async () => {
    setIsLoading(true);
    await checkServerAuth();
    setIsLoading(false);
  }, [checkServerAuth]);

  const contextValue: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    address,
    login,
    logout,
    getBalance,
    refreshAuth,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};