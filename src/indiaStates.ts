export interface IndianStateOption {
  code: string;
  name: string;
  type: 'State' | 'Union Territory';
  tessLang: string;
  langLabel: string;
}

export interface OcrLanguageOption {
  code: string;
  label: string;
}

export const OCR_LANGUAGE_OPTIONS: OcrLanguageOption[] = [
  { code: 'AUTO', label: 'Auto (Follows Selected State / English)' },
  { code: 'eng', label: 'English Only' },
  { code: 'tel', label: 'English + Telugu (తెలుగు)' },
  { code: 'hin', label: 'English + Hindi (हिन्दी)' },
  { code: 'mar', label: 'English + Marathi (मराठी)' },
  { code: 'tam', label: 'English + Tamil (தமிழ்)' },
  { code: 'kan', label: 'English + Kannada (ಕನ್ನಡ)' },
  { code: 'mal', label: 'English + Malayalam (മലയാളം)' },
  { code: 'ben', label: 'English + Bengali (বাংলা)' },
  { code: 'guj', label: 'English + Gujarati (ગુજરાતી)' },
  { code: 'pan', label: 'English + Punjabi (ਪੰਜਾਬੀ)' },
  { code: 'ori', label: 'English + Odia (ଓଡ଼ିଆ)' },
  { code: 'asm', label: 'English + Assamese (অসমীয়া)' },
];

export const INDIA_STATES_LIST: IndianStateOption[] = [
  // 28 States
  { code: 'AP', name: 'Andhra Pradesh', type: 'State', tessLang: 'tel', langLabel: 'Telugu' },
  { code: 'AR', name: 'Arunachal Pradesh', type: 'State', tessLang: 'eng', langLabel: 'English' },
  { code: 'AS', name: 'Assam', type: 'State', tessLang: 'asm', langLabel: 'Assamese' },
  { code: 'BR', name: 'Bihar', type: 'State', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'CG', name: 'Chhattisgarh', type: 'State', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'GA', name: 'Goa', type: 'State', tessLang: 'eng', langLabel: 'English' },
  { code: 'GJ', name: 'Gujarat', type: 'State', tessLang: 'guj', langLabel: 'Gujarati' },
  { code: 'HR', name: 'Haryana', type: 'State', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'HP', name: 'Himachal Pradesh', type: 'State', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'JH', name: 'Jharkhand', type: 'State', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'KA', name: 'Karnataka', type: 'State', tessLang: 'kan', langLabel: 'Kannada' },
  { code: 'KL', name: 'Kerala', type: 'State', tessLang: 'mal', langLabel: 'Malayalam' },
  { code: 'MP', name: 'Madhya Pradesh', type: 'State', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'MH', name: 'Maharashtra', type: 'State', tessLang: 'mar', langLabel: 'Marathi' },
  { code: 'MN', name: 'Manipur', type: 'State', tessLang: 'eng', langLabel: 'English' },
  { code: 'ML', name: 'Meghalaya', type: 'State', tessLang: 'eng', langLabel: 'English' },
  { code: 'MZ', name: 'Mizoram', type: 'State', tessLang: 'eng', langLabel: 'English' },
  { code: 'NL', name: 'Nagaland', type: 'State', tessLang: 'eng', langLabel: 'English' },
  { code: 'OD', name: 'Odisha', type: 'State', tessLang: 'ori', langLabel: 'Odia' },
  { code: 'PB', name: 'Punjab', type: 'State', tessLang: 'pan', langLabel: 'Punjabi' },
  { code: 'RJ', name: 'Rajasthan', type: 'State', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'SK', name: 'Sikkim', type: 'State', tessLang: 'eng', langLabel: 'English' },
  { code: 'TN', name: 'Tamil Nadu', type: 'State', tessLang: 'tam', langLabel: 'Tamil' },
  { code: 'TS', name: 'Telangana', type: 'State', tessLang: 'tel', langLabel: 'Telugu' },
  { code: 'TR', name: 'Tripura', type: 'State', tessLang: 'ben', langLabel: 'Bengali' },
  { code: 'UP', name: 'Uttar Pradesh', type: 'State', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'UK', name: 'Uttarakhand', type: 'State', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'WB', name: 'West Bengal', type: 'State', tessLang: 'ben', langLabel: 'Bengali' },

  // 8 Union Territories
  { code: 'AN', name: 'Andaman and Nicobar Islands', type: 'Union Territory', tessLang: 'eng', langLabel: 'English' },
  { code: 'CH', name: 'Chandigarh', type: 'Union Territory', tessLang: 'eng', langLabel: 'English' },
  { code: 'DN', name: 'Dadra and Nagar Haveli and Daman and Diu', type: 'Union Territory', tessLang: 'guj', langLabel: 'Gujarati' },
  { code: 'DL', name: 'Delhi', type: 'Union Territory', tessLang: 'hin', langLabel: 'Hindi' },
  { code: 'JK', name: 'Jammu and Kashmir', type: 'Union Territory', tessLang: 'eng', langLabel: 'English' },
  { code: 'LA', name: 'Ladakh', type: 'Union Territory', tessLang: 'eng', langLabel: 'English' },
  { code: 'LD', name: 'Lakshadweep', type: 'Union Territory', tessLang: 'mal', langLabel: 'Malayalam' },
  { code: 'PY', name: 'Puducherry', type: 'Union Territory', tessLang: 'tam', langLabel: 'Tamil' },
];
