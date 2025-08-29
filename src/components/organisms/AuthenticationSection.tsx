"use client";

import { useWeb3AuthState } from "@/hooks/useWeb3AuthState";
import { useEffect, useState } from "react";
import { LoginForm } from "./LoginForm";
import { UserProfile } from "./UserProfile";
import { LoadingSpinner } from "@/components/atoms";

interface AuthenticationSectionProps {
  onShowDetails?: () => void;
  showNavigation?: boolean;
}

export const AuthenticationSection = ({ 
  onShowDetails, 
  showNavigation = true 
}: AuthenticationSectionProps) => {
  const { isAuthenticated, isLoading } = useWeb3AuthState();
  const [mounted, setMounted] = useState(false);
  const [serverAuthChecked, setServerAuthChecked] = useState(false);
  const [serverAuthenticated, setServerAuthenticated] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Check server authentication immediately and when auth state changes
  useEffect(() => {
    const checkServerAuth = async () => {
      try {
        const response = await fetch('/api/auth/check', {
          // Add cache busting to prevent stale responses
          cache: 'no-cache',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        });
        if (response.ok) {
          const { isAuthenticated: serverAuth } = await response.json();
          console.log('🔍 Server auth check result:', serverAuth);
          setServerAuthenticated(serverAuth);
        } else {
          console.log('❌ Server auth check failed');
          setServerAuthenticated(false);
        }
      } catch (error) {
        console.log('❌ Server auth check error:', error);
        setServerAuthenticated(false);
      } finally {
        setServerAuthChecked(true);
        setLastCheckTime(Date.now());
      }
    };

    // Check immediately when mounted or when client auth state changes
    if (mounted) {
      checkServerAuth();
    }
  }, [mounted, isAuthenticated]); // Added isAuthenticated as dependency

  // Re-check server auth periodically to catch logout events
  useEffect(() => {
    if (!mounted) return;
    
    const interval = setInterval(() => {
      // Only check if it's been more than 1 second since last check
      if (Date.now() - lastCheckTime > 1000) {
        const checkServerAuth = async () => {
          try {
            const response = await fetch('/api/auth/check', {
              cache: 'no-cache',
              headers: {
                'Cache-Control': 'no-cache, no-store, must-revalidate'
              }
            });
            if (response.ok) {
              const { isAuthenticated: serverAuth } = await response.json();
              if (serverAuth !== serverAuthenticated) {
                console.log('🔄 Server auth state changed:', serverAuth);
                setServerAuthenticated(serverAuth);
              }
            }
          } catch (error) {
            // Silently handle periodic check errors
            if (serverAuthenticated) {
              setServerAuthenticated(false);
            }
          } finally {
            setLastCheckTime(Date.now());
          }
        };
        
        checkServerAuth();
      }
    }, 2000); // Check every 2 seconds

    return () => clearInterval(interval);
  }, [mounted, serverAuthenticated, lastCheckTime]);

  // Show loading only if we haven't checked server auth or client isn't mounted
  if (!mounted || !serverAuthChecked) {
    return (
      <div className="flex flex-col items-center space-y-4">
        <LoadingSpinner size="md" />
        <p className="text-muted-foreground">인증 상태 확인 중...</p>
      </div>
    );
  }

  // Prioritize server authentication state
  // If server says authenticated AND client agrees, show profile
  if (serverAuthenticated && isAuthenticated) {
    return (
      <UserProfile 
        onShowDetails={onShowDetails}
        showNavigation={showNavigation}
      />
    );
  }

  // If server says authenticated but client is still loading, show profile
  if (serverAuthenticated && isLoading) {
    return (
      <UserProfile 
        onShowDetails={onShowDetails}
        showNavigation={showNavigation}
      />
    );
  }

  // If client is still loading but server says not authenticated, show loading
  if (isLoading && !serverAuthenticated) {
    return (
      <div className="flex flex-col items-center space-y-4">
        <LoadingSpinner size="md" />
        <p className="text-muted-foreground">인증 상태 확인 중...</p>
      </div>
    );
  }

  // If client says authenticated but server disagrees, prefer server state (show login)
  // This handles the logout case more gracefully
  if (isAuthenticated && !serverAuthenticated) {
    console.log('⚠️ Client-server auth mismatch - showing login form');
    return <LoginForm />;
  }

  // Default: show login form if both server and client say not authenticated
  return <LoginForm />;
};