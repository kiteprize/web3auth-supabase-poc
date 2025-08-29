"use client";

import { useWeb3Auth } from "@web3auth/modal/react";
import { useEffect, useState, useCallback } from "react";
import { createSupabaseClient } from "@/lib/supabase/client";
import { generateUserIdentifier, generateSearchConditions, logUserIdentification } from "@/lib/auth/userIdentifier";

interface UserInfo {
  email?: string;
  name?: string;
  profileImage?: string;
  verifier?: string;
  verifierId?: string;
  typeOfLogin?: string;
}

export const useWeb3AuthState = () => {
  const { web3Auth, provider } = useWeb3Auth();
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [address, setAddress] = useState<string>("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [serverAuthChecked, setServerAuthChecked] = useState(false);
  const [tokenStored, setTokenStored] = useState(false);


  // Sync user profile with Supabase using improved user identification
  const syncUserProfile = useCallback(async () => {
    if (!web3Auth?.connected || !userInfo) return;

    try {
      const supabase = createSupabaseClient();
      const user = await web3Auth.getUserInfo();
      
      // Generate consistent user identifier
      const userId = logUserIdentification(user, 'sync');
      const searchConditions = generateSearchConditions(user);
      
      // First, try to find existing user with any of the search conditions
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
        // Update existing profile with current user identifier
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            web3auth_user_id: userId, // Ensure consistent identifier
            email: user.email,
            name: user.name,
            avatar_url: user.profileImage,
            verifier: (user as any).verifier,
            verifier_id: (user as any).verifierId,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingProfile.id);
        
        if (updateError) {
          console.error('❌ Error updating user profile:', updateError);
        } else {
          console.log('✅ Profile updated successfully');
        }
      } else {
        // Create new profile
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            web3auth_user_id: userId,
            email: user.email,
            name: user.name,
            avatar_url: user.profileImage,
            verifier: (user as any).verifier,
            verifier_id: (user as any).verifierId,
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
  }, [web3Auth, userInfo]);

  // First priority: Check server authentication status
  useEffect(() => {
    const checkServerAuth = async () => {
      try {
        const response = await fetch('/api/auth/check');
        if (response.ok) {
          const { isAuthenticated: serverAuth } = await response.json();
          if (serverAuth) {
            console.log('🔍 Server authentication confirmed - user is logged in');
            setIsAuthenticated(true);
            setTokenStored(true); // 서버에 토큰이 있으면 저장됨으로 표시
          } else {
            console.log('❌ No server authentication found');
            setIsAuthenticated(false);
            setTokenStored(false);
          }
        }
      } catch (error) {
        console.log('Failed to check server auth:', error);
        setIsAuthenticated(false);
        setTokenStored(false);
      } finally {
        setServerAuthChecked(true);
      }
    };

    checkServerAuth();
  }, []);

  // Second priority: Initialize Web3Auth state after server auth is checked
  useEffect(() => {
    if (!serverAuthChecked) return; // Wait for server auth check first
    let isMounted = true;
    
    const init = async () => {
      if (!isMounted) return;
      
      // If already authenticated via server, setup Web3Auth
      if (isAuthenticated && web3Auth && web3Auth.connected && provider) {
        console.log('🔗 Web3Auth connected, server already authenticated - no token update needed');
        
        try {
          const user = await web3Auth.getUserInfo();
          if (!isMounted) return;
          
          setUserInfo(user);
          
          // 서버에서 이미 인증된 경우 토큰 재저장 불필요
          console.log('✅ Server already has valid token, skipping token update');
          
          // Get user's wallet address for authenticated users
          if (provider && isMounted) {
            const accounts = await provider.request({
              method: "eth_accounts",
            }) as string[];
            if (accounts && accounts.length > 0 && isMounted) {
              setAddress(accounts[0]);
            }
          }
        } catch (error) {
          console.error("Error fetching user info:", error);
        }
      } 
      // If not authenticated but Web3Auth is connected (new login)
      else if (!isAuthenticated && web3Auth && web3Auth.connected && provider) {
        console.log('🔗 New Web3Auth login detected');
        
        try {
          const user = await web3Auth.getUserInfo();
          if (!isMounted) return;
          
          setUserInfo(user);
          
          // Store new token only for new logins
          console.log('🔐 Storing new auth token for fresh login...');
          setTokenStored(true);
          setIsAuthenticated(true);
          
          // Generate consistent user identifier for new login JWT
          const userId = generateUserIdentifier(user);
          
          const mockPayload = {
            sub: userId,
            email: user.email,
            name: user.name,
            picture: user.profileImage,
            verifier: (user as any).verifier,
            verifierId: (user as any).verifierId,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60),
          };
          
          const response = await fetch('/api/auth/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ web3authToken: 'mock', userInfo: mockPayload }),
          });

          if (response.ok) {
            console.log('✅ New token stored successfully - redirecting to refresh server state');
            // 서버 상태와 동기화를 위해 페이지 새로고침 (한번만)
            window.location.href = "/";
            return;
          } else {
            console.error('❌ Failed to store new token');
            setTokenStored(false);
            setIsAuthenticated(false);
          }
        } catch (error) {
          console.error('❌ Error storing new auth token:', error);
          setTokenStored(false);
          setIsAuthenticated(false);
        }
      }
      // If authenticated via server but Web3Auth not connected (state mismatch)
      else if (isAuthenticated && (!web3Auth?.connected)) {
        console.log('🔄 Server authenticated but Web3Auth not connected - clearing server state');
        // Clear server-side token to prevent state mismatch
        await fetch('/api/auth/token', { method: 'DELETE' });
        setIsAuthenticated(false);
        setUserInfo(null);
        setAddress("");
        setTokenStored(false);
      }
      // Neither authenticated - but Web3Auth might be available for new login
      else {
        if (web3Auth && !web3Auth.connected) {
          console.log('🔄 No authentication - Web3Auth available for login');
          setIsAuthenticated(false);
          setUserInfo(null);
          setAddress("");
          setTokenStored(false);
        } else {
          console.log('❌ No authentication detected and no Web3Auth available');
          setIsAuthenticated(false);
          setUserInfo(null);
          setAddress("");
          setTokenStored(false);
        }
      }
      
      if (isMounted) {
        setIsLoading(false);
      }
    };

    init();
    
    return () => {
      isMounted = false;
    };
  }, [serverAuthChecked, isAuthenticated, web3Auth, provider, tokenStored]);

  // Sync user profile when userInfo changes
  useEffect(() => {
    if (userInfo && web3Auth?.connected) {
      syncUserProfile();
    }
  }, [userInfo, web3Auth?.connected, syncUserProfile]);

  const logout = async () => {
    if (!web3Auth) {
      console.log("web3Auth not initialized yet");
      return;
    }
    
    try {
      console.log('🔓 Starting logout process...');
      
      // Clear server-side JWT cookie first
      await fetch('/api/auth/token', { method: 'DELETE' });
      console.log('✅ Server token cleared');
      
      // Web3Auth logout
      await web3Auth.logout();
      console.log('✅ Web3Auth logout completed');
      
      // Reset all client state immediately and synchronously
      setIsAuthenticated(false);
      setUserInfo(null);
      setAddress("");
      setTokenStored(false);
      setServerAuthChecked(false); // Force re-check server auth
      setIsLoading(false);
      
      console.log('✅ All client state cleared - logout complete');
      
    } catch (error) {
      console.error("Logout error:", error);
      // Even if there's an error, reset the state
      setIsAuthenticated(false);
      setUserInfo(null);
      setAddress("");
      setTokenStored(false);
      setServerAuthChecked(false);
      setIsLoading(false);
    }
  };

  const getBalance = async () => {
    if (!provider || !address) return "0";
    
    try {
      const balance = await provider.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      }) as string;
      
      // Convert from wei to ETH
      const ethBalance = parseInt(balance, 16) / Math.pow(10, 18);
      return ethBalance.toFixed(6);
    } catch (error) {
      console.error("Error fetching balance:", error);
      return "0";
    }
  };

  return {
    web3Auth,
    provider,
    isLoading,
    isAuthenticated,
    userInfo,
    address,
    logout,
    getBalance,
  };
};