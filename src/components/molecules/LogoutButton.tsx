"use client";

import { useState } from "react";
import { Button } from "@/components/atoms";
import { LoadingSpinner } from "@/components/atoms";
import { useAuth } from "@/components/auth";

export const LogoutButton = () => {
  const { logout, isLoading } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      console.log('🔓 Starting logout with new modular auth system...');
      
      // Use the new modular logout function (handles redirect automatically)
      await logout();
      
    } catch (error) {
      console.error("❌ Logout error:", error);
      setIsLoggingOut(false);
      // Even if there's an error, redirect to home
      window.location.href = "/";
    }
  };

  return (
    <Button 
      onClick={handleLogout}
      disabled={isLoggingOut || isLoading}
      variant="outline"
    >
      {(isLoggingOut || isLoading) ? (
        <div className="flex items-center gap-2">
          <LoadingSpinner size="sm" />
          Logging out...
        </div>
      ) : (
        "Sign Out"
      )}
    </Button>
  );
};