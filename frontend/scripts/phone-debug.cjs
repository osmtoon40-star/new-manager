const { parsePhoneNumberFromString } = require('libphonenumber-js');

const s = '9876543210';
const iso = 'IN';
const p1 = parsePhoneNumberFromString(s, iso);
console.log('p1', !!p1, p1 && { possible: p1.isPossible(), valid: p1.isValid(), national: p1.nationalNumber });
const alt = parsePhoneNumberFromString('+91' + s);
console.log('alt', !!alt, alt && { possible: alt.isPossible(), valid: alt.isValid(), national: alt.nationalNumber });
