import { parsePhoneNumberFromString } from 'libphonenumber-js';

function mapCountryToISO(countryValue?: string): string | undefined {
  if (!countryValue) return undefined;
  const v = countryValue.toLowerCase();
  if (v.includes('india')) return 'IN';
  if (v.includes('united states') || v.includes('usa') || v.includes('america')) return 'US';
  if (v.includes('united kingdom') || v.includes('britain') || v.includes('uk')) return 'GB';
  if (v.includes('canada')) return 'CA';
  if (v.includes('australia')) return 'AU';
  return undefined;
}

const FAKE_PATTERNS = [
  '0000000000',
  '1111111111',
  '2222222222',
  '3333333333',
  '4444444444',
  '5555555555',
  '6666666666',
  '7777777777',
  '8888888888',
  '9999999999',
  '1234567890',
  '0123456789',
  '9876543210',
];

export function isEnterprisePhoneValid(raw: string, countryValue?: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const s = raw.trim();
  if (s.length === 0) return false;

  // Reject non-digit characters (allow leading +)
  if (!/^\+?[0-9 ()-]+$/.test(s)) return false;

  const digits = s.replace(/\D/g, '');
  if (digits.length === 0) return false;

  // Reject fake exact patterns
  if (FAKE_PATTERNS.includes(digits)) return false;
  // Reject repeated single digit like 66666666
  if (/^(\d)\1+$/.test(digits)) return false;
  // Reject ascending or descending sequences of length >= 6
  if (/^(?:0123456789|1234567890|9876543210)$/.test(digits)) return false;

  const iso = mapCountryToISO(countryValue);
  try {
    let phone;
    if (iso) {
      phone = parsePhoneNumberFromString(s, iso as any);
    } else {
      phone = parsePhoneNumberFromString(s as any);
    }
    if (!phone) return false;
    // Use library-valid check
    if (!phone.isPossible()) return false;
    if (!phone.isValid()) {
      // try with explicit country calling code if national form was provided
      const callingCodes: Record<string, string> = { IN: '91', US: '1', GB: '44', CA: '1', AU: '61' };
      if (iso && callingCodes[iso]) {
        const alt = parsePhoneNumberFromString('+' + callingCodes[iso] + digits);
        if (alt && alt.isPossible() && alt.isValid()) {
          phone = alt;
        } else {
          return false;
        }
      } else {
        return false;
      }
    }

    // For India, enforce exactly 10-digit national number
    if (iso === 'IN') {
      const national = phone.nationalNumber;
      if (!national) return false;
      if (national.length !== 10) return false;
    }

    return true;
  } catch (e) {
    return false;
  }
}
