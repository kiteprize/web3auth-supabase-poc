"use client";

import { Avatar, AvatarImage, AvatarFallback, Badge } from "@/components/atoms";
import { Icon, GoogleIcon } from "@/components/atoms";
import { Mail, Phone, Smartphone, User } from "lucide-react";

interface UserCardProps {
  name?: string;
  email?: string;
  profileImage?: string;
  loginType?: string;
  size?: "sm" | "md" | "lg";
}

const getLoginTypeIcon = (type?: string) => {
  switch (type) {
    case "email_passwordless":
      return <Icon icon={Mail} size="sm" />;
    case "sms_passwordless":
      return <Icon icon={Phone} size="sm" />;
    case "google":
      return <GoogleIcon size="sm" />;
    case "apple":
      return <Icon icon={Smartphone} size="sm" />;
    default:
      return <Icon icon={User} size="sm" />;
  }
};

const getLoginTypeName = (type?: string) => {
  switch (type) {
    case "email_passwordless":
      return "이메일";
    case "sms_passwordless":
      return "전화번호";
    case "google":
      return "구글";
    case "apple":
      return "애플";
    default:
      return "알 수 없음";
  }
};

const getInitials = (name?: string) => {
  if (!name) return "U";
  return name
    .split(" ")
    .map(word => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export const UserCard = ({ 
  name, 
  email, 
  profileImage, 
  loginType, 
  size = "md" 
}: UserCardProps) => {
  const avatarSizes = {
    sm: "h-12 w-12",
    md: "h-20 w-20",
    lg: "h-24 w-24",
  };

  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <Avatar className={avatarSizes[size]}>
        <AvatarImage src={profileImage} alt="Profile" />
        <AvatarFallback className="text-lg font-semibold">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      
      {name && (
        <div className="text-center">
          <h3 className={`${textSizes[size]} font-semibold`}>{name}</h3>
        </div>
      )}

      {email && (
        <div className="text-center">
          <p className="text-muted-foreground text-sm">{email}</p>
        </div>
      )}

      {loginType && (
        <div className="flex items-center gap-2">
          {getLoginTypeIcon(loginType)}
          <Badge variant="secondary">
            {getLoginTypeName(loginType)}
          </Badge>
        </div>
      )}
    </div>
  );
};