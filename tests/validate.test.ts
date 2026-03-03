import { describe, it, expect } from 'bun:test';
import { validatePhone, validateBatch } from '../src/validate';

describe('validatePhone', () => {
  // Valid US numbers
  it('should validate a US number in E.164 format', () => {
    const result = validatePhone('+12025551234');
    expect(result.valid).toBe(true);
    expect(result.e164).toBe('+12025551234');
    expect(result.country).toBe('United States');
    expect(result.countryCallingCode).toBe('1');
  });

  it('should validate a US number with default country', () => {
    const result = validatePhone('(202) 555-1234', 'US');
    expect(result.valid).toBe(true);
    expect(result.e164).toBe('+12025551234');
    expect(result.national).toBeDefined();
    expect(result.international).toBeDefined();
  });

  it('should format national and international formats', () => {
    const result = validatePhone('+12025551234');
    expect(result.national).not.toBeNull();
    expect(result.international).not.toBeNull();
  });

  // Valid UK numbers
  it('should validate a UK mobile number', () => {
    const result = validatePhone('+447400123456');
    expect(result.valid).toBe(true);
    expect(result.country).toBe('United Kingdom');
    expect(result.countryCallingCode).toBe('44');
  });

  it('should validate a UK landline', () => {
    const result = validatePhone('+442071234567');
    expect(result.valid).toBe(true);
    expect(result.country).toBe('United Kingdom');
  });

  // Valid German number
  it('should validate a German number', () => {
    const result = validatePhone('+4915112345678');
    expect(result.valid).toBe(true);
    expect(result.country).toBe('Germany');
    expect(result.countryCallingCode).toBe('49');
  });

  // Valid Japanese number
  it('should validate a Japanese number', () => {
    const result = validatePhone('+81312345678');
    expect(result.valid).toBe(true);
    expect(result.country).toBe('Japan');
  });

  // Valid Australian number
  it('should validate an Australian number', () => {
    const result = validatePhone('+61412345678');
    expect(result.valid).toBe(true);
    expect(result.country).toBe('Australia');
  });

  // Valid Indian number
  it('should validate an Indian number', () => {
    const result = validatePhone('+919876543210');
    expect(result.valid).toBe(true);
    expect(result.country).toBe('India');
  });

  // Phone type detection
  it('should detect mobile number type', () => {
    const result = validatePhone('+447400123456');
    expect(result.type).toBe('MOBILE');
  });

  it('should detect fixed line type', () => {
    const result = validatePhone('+442071234567');
    expect(result.type).toBe('FIXED_LINE');
  });

  // Invalid numbers
  it('should reject an empty string', () => {
    const result = validatePhone('');
    expect(result.valid).toBe(false);
    expect(result.error).not.toBeNull();
  });

  it('should reject random text', () => {
    const result = validatePhone('not a phone number');
    expect(result.valid).toBe(false);
    expect(result.error).not.toBeNull();
  });

  it('should reject too short numbers', () => {
    const result = validatePhone('+1234');
    expect(result.valid).toBe(false);
  });

  it('should handle null-like inputs gracefully', () => {
    const result = validatePhone(null as any);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Empty or invalid input');
  });

  it('should handle undefined gracefully', () => {
    const result = validatePhone(undefined as any);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Empty or invalid input');
  });

  // isPossible
  it('should set isPossible for valid numbers', () => {
    const result = validatePhone('+12025551234');
    expect(result.isPossible).toBe(true);
  });

  // Whitespace handling
  it('should handle numbers with extra whitespace', () => {
    const result = validatePhone('  +12025551234  ');
    expect(result.valid).toBe(true);
    expect(result.e164).toBe('+12025551234');
  });

  // Numbers without + prefix
  it('should validate number with default country and no +', () => {
    const result = validatePhone('0412345678', 'AU');
    expect(result.valid).toBe(true);
    expect(result.country).toBe('Australia');
  });

  // E.164 format for invalid
  it('should return null e164 for invalid numbers', () => {
    const result = validatePhone('12345');
    expect(result.e164).toBeNull();
  });

  // Brazilian number
  it('should validate a Brazilian number', () => {
    const result = validatePhone('+5511987654321');
    expect(result.valid).toBe(true);
    expect(result.country).toBe('Brazil');
  });

  // French number
  it('should validate a French number', () => {
    const result = validatePhone('+33612345678');
    expect(result.valid).toBe(true);
    expect(result.country).toBe('France');
  });
});

describe('validateBatch', () => {
  it('should validate multiple numbers', () => {
    const result = validateBatch(['+12025551234', '+447400123456', 'invalid']);
    expect(result.results).toHaveLength(3);
    expect(result.totalValid).toBe(2);
    expect(result.totalInvalid).toBe(1);
  });

  it('should handle all valid numbers', () => {
    const result = validateBatch(['+12025551234', '+447400123456']);
    expect(result.totalValid).toBe(2);
    expect(result.totalInvalid).toBe(0);
  });

  it('should handle all invalid numbers', () => {
    const result = validateBatch(['abc', 'xyz', '123']);
    expect(result.totalValid).toBe(0);
    expect(result.totalInvalid).toBe(3);
  });

  it('should pass default country to all validations', () => {
    const result = validateBatch(['(202) 555-1234', '(310) 555-5678'], 'US');
    expect(result.totalValid).toBe(2);
    result.results.forEach((r) => {
      expect(r.country).toBe('United States');
    });
  });

  it('should handle single number batch', () => {
    const result = validateBatch(['+12025551234']);
    expect(result.results).toHaveLength(1);
    expect(result.totalValid).toBe(1);
  });
});
