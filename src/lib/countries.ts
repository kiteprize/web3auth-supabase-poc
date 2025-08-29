export interface Country {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
  format?: string;
}

export const countries: Country[] = [
  {
    code: "KR",
    name: "South Korea",
    dialCode: "+82",
    flag: "🇰🇷",
    format: "010-####-####"
  },
  {
    code: "US",
    name: "United States",
    dialCode: "+1",
    flag: "🇺🇸",
    format: "(###) ###-####"
  },
  {
    code: "JP",
    name: "Japan",
    dialCode: "+81",
    flag: "🇯🇵",
    format: "090-####-####"
  },
  {
    code: "CN",
    name: "China",
    dialCode: "+86",
    flag: "🇨🇳",
    format: "###-####-####"
  },
  {
    code: "GB",
    name: "United Kingdom",
    dialCode: "+44",
    flag: "🇬🇧",
    format: "##### ######"
  },
  {
    code: "DE",
    name: "Germany",
    dialCode: "+49",
    flag: "🇩🇪",
    format: "#### ########"
  },
  {
    code: "FR",
    name: "France",
    dialCode: "+33",
    flag: "🇫🇷",
    format: "## ## ## ## ##"
  },
  {
    code: "IN",
    name: "India",
    dialCode: "+91",
    flag: "🇮🇳",
    format: "#####-#####"
  },
  {
    code: "SG",
    name: "Singapore",
    dialCode: "+65",
    flag: "🇸🇬",
    format: "####-####"
  },
  {
    code: "AU",
    name: "Australia",
    dialCode: "+61",
    flag: "🇦🇺",
    format: "#### ### ###"
  }
];

export const formatPhoneNumber = (phoneNumber: string, country: Country): string => {
  // Remove all non-digit characters
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  if (country.code === 'KR') {
    // Korean phone number formatting
    if (cleaned.length <= 3) {
      return cleaned;
    } else if (cleaned.length <= 7) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    } else if (cleaned.length <= 11) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
    }
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7, 11)}`;
  }
  
  if (country.code === 'US') {
    // US phone number formatting
    if (cleaned.length <= 3) {
      return cleaned;
    } else if (cleaned.length <= 6) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
    } else if (cleaned.length <= 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  }
  
  // Default formatting for other countries
  return cleaned;
};

export const getInternationalPhoneNumber = (phoneNumber: string, country: Country): string => {
  // Remove all non-digit characters
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  if (country.code === 'KR') {
    // Remove leading 0 if present (Korean mobile numbers often start with 010)
    const withoutLeadingZero = cleaned.startsWith('0') ? cleaned.slice(1) : cleaned;
    return `${country.dialCode}-${withoutLeadingZero}`;
  }
  
  if (country.code === 'US') {
    // US numbers are 10 digits without country code
    if (cleaned.length === 10) {
      return `${country.dialCode}-${cleaned}`;
    } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
      return `+1-${cleaned.slice(1)}`;
    }
    return `${country.dialCode}-${cleaned}`;
  }
  
  // For other countries, just prepend the dial code with dash format
  return `${country.dialCode}-${cleaned}`;
};

export const validatePhoneNumber = (phoneNumber: string, country: Country): boolean => {
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  if (country.code === 'KR') {
    // Korean mobile numbers: 010/011/016/017/018/019 + 8 digits
    return /^(010|011|016|017|018|019)\d{8}$/.test(cleaned) || 
           /^10\d{8}$/.test(cleaned) || // without leading 0
           /^11\d{8}$/.test(cleaned) || // 011 without leading 0
           /^16\d{8}$/.test(cleaned) || // 016 without leading 0
           /^17\d{8}$/.test(cleaned) || // 017 without leading 0
           /^18\d{8}$/.test(cleaned) || // 018 without leading 0
           /^19\d{8}$/.test(cleaned);   // 019 without leading 0
  }
  
  if (country.code === 'US') {
    // US numbers: 10 digits
    return /^\d{10}$/.test(cleaned) || /^1\d{10}$/.test(cleaned);
  }
  
  // Basic validation for other countries (at least 7 digits, max 15)
  return cleaned.length >= 7 && cleaned.length <= 15;
};