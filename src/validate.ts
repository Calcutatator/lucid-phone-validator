import {
  parsePhoneNumberWithError,
  parsePhoneNumber,
  isValidPhoneNumber,
  getCountryCallingCode,
  getExampleNumber,
  ParseError,
  CountryCode,
} from 'libphonenumber-js';
import type { PhoneNumber } from 'libphonenumber-js';

export interface PhoneValidationResult {
  input: string;
  valid: boolean;
  e164: string | null;
  national: string | null;
  international: string | null;
  country: string | null;
  countryCallingCode: string | null;
  type: string | null;
  carrier: string | null;
  isPossible: boolean;
  error: string | null;
}

export interface BatchResult {
  results: PhoneValidationResult[];
  totalValid: number;
  totalInvalid: number;
}

// Country name lookup
const COUNTRY_NAMES: Record<string, string> = {
  US: 'United States', GB: 'United Kingdom', CA: 'Canada', AU: 'Australia',
  DE: 'Germany', FR: 'France', IT: 'Italy', ES: 'Spain', NL: 'Netherlands',
  BE: 'Belgium', AT: 'Austria', CH: 'Switzerland', SE: 'Sweden', NO: 'Norway',
  DK: 'Denmark', FI: 'Finland', PT: 'Portugal', IE: 'Ireland', PL: 'Poland',
  CZ: 'Czech Republic', GR: 'Greece', HU: 'Hungary', RO: 'Romania',
  BG: 'Bulgaria', HR: 'Croatia', SK: 'Slovakia', SI: 'Slovenia',
  LT: 'Lithuania', LV: 'Latvia', EE: 'Estonia', LU: 'Luxembourg',
  MT: 'Malta', CY: 'Cyprus', JP: 'Japan', CN: 'China', KR: 'South Korea',
  IN: 'India', BR: 'Brazil', MX: 'Mexico', AR: 'Argentina', CL: 'Chile',
  CO: 'Colombia', PE: 'Peru', ZA: 'South Africa', NG: 'Nigeria',
  KE: 'Kenya', EG: 'Egypt', MA: 'Morocco', TN: 'Tunisia',
  SA: 'Saudi Arabia', AE: 'United Arab Emirates', IL: 'Israel',
  TR: 'Turkey', RU: 'Russia', UA: 'Ukraine', NZ: 'New Zealand',
  SG: 'Singapore', MY: 'Malaysia', TH: 'Thailand', PH: 'Philippines',
  ID: 'Indonesia', VN: 'Vietnam', TW: 'Taiwan', HK: 'Hong Kong',
};

function getCountryName(code: string | undefined): string | null {
  if (!code) return null;
  return COUNTRY_NAMES[code.toUpperCase()] ?? code;
}

export function validatePhone(
  input: string,
  defaultCountry?: string
): PhoneValidationResult {
  if (!input || typeof input !== 'string' || input.trim().length === 0) {
    return {
      input,
      valid: false,
      e164: null,
      national: null,
      international: null,
      country: null,
      countryCallingCode: null,
      type: null,
      carrier: null,
      isPossible: false,
      error: 'Empty or invalid input',
    };
  }

  const cleaned = input.trim();

  try {
    const phone = parsePhoneNumberWithError(
      cleaned,
      defaultCountry as CountryCode | undefined
    );

    const valid = phone.isValid();
    const country = phone.country ?? null;

    return {
      input: cleaned,
      valid,
      e164: valid ? phone.format('E.164') : null,
      national: valid ? phone.format('NATIONAL') : null,
      international: valid ? phone.format('INTERNATIONAL') : null,
      country: getCountryName(country ?? undefined),
      countryCallingCode: phone.countryCallingCode ?? null,
      type: phone.getType() ?? null,
      carrier: null,
      isPossible: phone.isPossible(),
      error: valid ? null : 'Number is not valid for the detected country',
    };
  } catch (err) {
    if (err instanceof ParseError) {
      return {
        input: cleaned,
        valid: false,
        e164: null,
        national: null,
        international: null,
        country: null,
        countryCallingCode: null,
        type: null,
        carrier: null,
        isPossible: false,
        error: err.message,
      };
    }

    return {
      input: cleaned,
      valid: false,
      e164: null,
      national: null,
      international: null,
      country: null,
      countryCallingCode: null,
      type: null,
      carrier: null,
      isPossible: false,
      error: 'Failed to parse phone number',
    };
  }
}

export function validateBatch(
  numbers: string[],
  defaultCountry?: string
): BatchResult {
  const results = numbers.map((n) => validatePhone(n, defaultCountry));
  return {
    results,
    totalValid: results.filter((r) => r.valid).length,
    totalInvalid: results.filter((r) => !r.valid).length,
  };
}
