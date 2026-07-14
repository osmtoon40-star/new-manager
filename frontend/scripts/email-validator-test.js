function isEnterpriseEmailValid(raw) {
  if (!raw || typeof raw !== 'string') return false;
  const email = raw.trim();
  if (email.length === 0 || email.length > 254) return false;
  if (email.includes(' ')) return false;
  if (email.includes('..')) return false;

  const atCount = (email.match(/@/g) || []).length;
  if (atCount !== 1) return false;

  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const local = parts[0];
  const domain = parts[1].toLowerCase();

  if (!local || !domain) return false;

  if (local.length < 1 || local.length > 64) return false;
  if (local.startsWith('.') || local.endsWith('.')) return false;
  if (local.includes('..')) return false;
  const localAllowed = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.\-]+$/;
  if (!localAllowed.test(local)) return false;

  const labels = domain.split('.');
  if (labels.some((l) => l.length === 0)) return false;
  const labelRe = /^[a-z0-9-]+$/;
  for (const lbl of labels) {
    if (lbl.length < 1 || lbl.length > 63) return false;
    if (!labelRe.test(lbl)) return false;
    if (lbl.startsWith('-') || lbl.endsWith('-')) return false;
  }
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,63}$/.test(tld)) return false;

  if (labels.length >= 2) {
    if (labels[labels.length - 1] === labels[labels.length - 2]) return false;
  }

  const twoPartTLDs = new Set(['co.in', 'com.au', 'co.uk']);
  let tldPartsLen = 1;
  const lastTwo = labels.slice(-2).join('.');
  if (twoPartTLDs.has(lastTwo)) tldPartsLen = 2;

  const registrableIndex = labels.length - tldPartsLen - 1;
  if (registrableIndex < 0) return false;

  const subdomainCount = registrableIndex;
  if (subdomainCount > 1) return false;

  const maxAllowedLabels = 1 + 1 + tldPartsLen;
  if (labels.length > maxAllowedLabels) return false;

  return true;
}

const shouldPass = [
  'john@gmail.com',
  'john.doe@gmail.com',
  'employee@company.com',
  'employee@company.co.in',
  'user@mail.company.com'
];

const shouldFail = [
  'yguguyguywguyd@vikal.co.in.nejkwnjk.com',
  'user@company.com.xyz.com',
  'user@company.co.in.test.org',
  'user@company.com.com',
  'user@company.co.in.in',
  'john@gmail..com',
  'john@@gmail.com',
  'john@.com',
  '@gmail.com'
];

console.log('Testing should PASS cases:');
let ok = true;
for (const e of shouldPass) {
  const res = isEnterpriseEmailValid(e);
  console.log(e, res ? 'PASS' : 'FAIL');
  if (!res) ok = false;
}
console.log('\nTesting should FAIL cases:');
for (const e of shouldFail) {
  const res = isEnterpriseEmailValid(e);
  console.log(e, !res ? 'FAIL_OK' : 'UNEXPECTED_PASS');
  if (res) ok = false;
}
process.exit(ok ? 0 : 2);
