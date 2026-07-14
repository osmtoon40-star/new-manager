const { parsePhoneNumberFromString } = require('libphonenumber-js');

function mapCountryToISO(countryValue) {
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

function isEnterprisePhoneValid(raw, countryValue) {
  if (!raw || typeof raw !== 'string') return false;
  const s = raw.trim();
  if (s.length === 0) return false;
  if (!/^\+?[0-9 ()-]+$/.test(s)) return false;
  const digits = s.replace(/\D/g, '');
  if (digits.length === 0) return false;
  if (FAKE_PATTERNS.includes(digits)) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  if (/^(?:0123456789|1234567890|9876543210)$/.test(digits)) return false;
  const iso = mapCountryToISO(countryValue);
  try {
    let phone;
    if (iso) phone = parsePhoneNumberFromString(s, iso);
    else phone = parsePhoneNumberFromString(s);
    if (!phone) return false;
    if (!phone.isPossible()) return false;
    if (!phone.isValid()) return false;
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

const shouldFail = [
  '6666666666',
  '6666666666666666',
  '0000000000',
  '1111111111',
  '1234567890',
  '9876543210',
  '942893238',
  '99999',
  'abcdefghij',
  '12345abcde',
];

console.log('Testing fail cases for India:');
for (const t of shouldFail) {
  console.log(t, isEnterprisePhoneValid(t, 'India') ? 'UNEXPECTED_PASS' : 'FAIL_OK');
}

const validIndia = ['+919876543210', '9876543210', '0919876543210'];
console.log('\nTesting valid India examples:');
for (const t of validIndia) {
  console.log(t, isEnterprisePhoneValid(t, 'India') ? 'PASS' : 'FAIL');
}

console.log('\nTesting US numbers:');
const usTests = ['+12025550123', '2025550123', '1234567890'];
for (const t of usTests) {
  console.log(t, isEnterprisePhoneValid(t, 'United States') ? 'PASS_OR_FAIL:' + isEnterprisePhoneValid(t, 'United States') : 'ERROR');
}
