"use client";

import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/atoms";
import { countries, formatPhoneNumber, getInternationalPhoneNumber, validatePhoneNumber, type Country } from "@/lib/countries";

interface PhoneInputProps {
  selectedCountry: Country;
  phoneNumber: string;
  onCountryChange: (countryCode: string) => void;
  onPhoneChange: (phone: string) => void;
  disabled?: boolean;
  error?: string;
}

export const PhoneInput = ({
  selectedCountry,
  phoneNumber,
  onCountryChange,
  onPhoneChange,
  disabled = false,
  error
}: PhoneInputProps) => {
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const formatted = formatPhoneNumber(value, selectedCountry);
    onPhoneChange(formatted);
  };

  const getPlaceholder = () => {
    switch (selectedCountry.code) {
      case 'KR':
        return "010-1234-5678";
      case 'US':
        return "(555) 123-4567";
      case 'JP':
        return "090-1234-5678";
      case 'CN':
        return "138-0013-8000";
      case 'GB':
        return "07400 123456";
      case 'DE':
        return "0151 12345678";
      case 'FR':
        return "06 12 34 56 78";
      case 'IN':
        return "98765-43210";
      case 'SG':
        return "9123-4567";
      case 'AU':
        return "0412 345 678";
      default:
        return "Enter phone number";
    }
  };

  return (
    <div className="space-y-4">
      {/* Country Select */}
      <div className="space-y-2">
        <label className="text-sm font-medium">국가 선택</label>
        <Select value={selectedCountry.code} onValueChange={onCountryChange} disabled={disabled}>
          <SelectTrigger className="w-full">
            <SelectValue>
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedCountry.flag}</span>
                <span>{selectedCountry.name}</span>
                <span className="text-muted-foreground">({selectedCountry.dialCode})</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country.code} value={country.code}>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{country.flag}</span>
                  <span>{country.name}</span>
                  <span className="text-muted-foreground">({country.dialCode})</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Phone Number Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium">전화번호</label>
        <div className="flex gap-2">
          <div className="flex items-center px-3 py-2 border border-input rounded-md bg-muted text-sm min-w-fit">
            <span className="text-lg mr-1">{selectedCountry.flag}</span>
            <span>{selectedCountry.dialCode}</span>
          </div>
          <Input
            type="tel"
            placeholder={getPlaceholder()}
            value={phoneNumber}
            onChange={handlePhoneChange}
            disabled={disabled}
            className="flex-1"
          />
        </div>
        
        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}
        
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">
            {selectedCountry.code === 'KR' ? 
              "010, 011, 016, 017, 018, 019로 시작하는 번호를 입력해주세요." :
              `${selectedCountry.name} 형식에 맞춰 입력해주세요.`
            }
          </p>
          {phoneNumber && (
            <p className="text-xs text-blue-500">
              Web3Auth 전송 형식: <span className="font-mono">{getInternationalPhoneNumber(phoneNumber, selectedCountry)}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};