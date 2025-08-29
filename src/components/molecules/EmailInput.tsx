"use client";

import { Input } from "@/components/atoms";

interface EmailInputProps {
  email: string;
  onEmailChange: (email: string) => void;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
}

export const EmailInput = ({
  email,
  onEmailChange,
  disabled = false,
  error,
  placeholder = "이메일 주소를 입력하세요"
}: EmailInputProps) => {
  return (
    <div className="space-y-2">
      <Input
        type="email"
        placeholder={placeholder}
        value={email}
        onChange={(e) => onEmailChange(e.target.value)}
        disabled={disabled}
        className="w-full"
      />
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
      <p className="text-xs text-gray-500">
        입력하신 이메일로 인증 링크를 보내드립니다.
      </p>
    </div>
  );
};