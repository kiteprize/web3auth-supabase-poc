"use client";

import { Button } from "@/components/atoms";
import { LoadingSpinner, Icon, GoogleIcon } from "@/components/atoms";
import { Mail, Phone, Smartphone, LucideIcon } from "lucide-react";

interface LoginButtonProps {
  type: "email" | "phone" | "google" | "apple";
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}

const getLoginIcon = (type: string): React.ReactNode => {
  switch (type) {
    case "email":
      return <Icon icon={Mail} className="text-blue-500" />;
    case "phone":
      return <Icon icon={Phone} className="text-green-500" />;
    case "google":
      return <GoogleIcon />;
    case "apple":
      return <Icon icon={Smartphone} />;
    default:
      return null;
  }
};

export const LoginButton = ({ 
  type, 
  onClick, 
  isLoading = false, 
  disabled = false, 
  children 
}: LoginButtonProps) => {
  return (
    <Button
      onClick={onClick}
      variant="outline"
      className="w-full justify-start gap-3 h-12"
      disabled={isLoading || disabled}
    >
      {isLoading ? (
        <LoadingSpinner size="sm" />
      ) : (
        getLoginIcon(type)
      )}
      <span>{children}</span>
    </Button>
  );
};