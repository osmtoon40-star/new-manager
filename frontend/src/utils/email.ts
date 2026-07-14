export function isEnterpriseEmailValid(raw: string): boolean {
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

  // Local part checks
  if (local.length < 1 || local.length > 64) return false;
  if (local.startsWith('.') || local.endsWith('.')) return false;
  if (local.includes('..')) return false;
  const localAllowed = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.\-]+$/;
  if (!localAllowed.test(local)) return false;

  // Domain checks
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

  // Detect simple repeated terminal labels like com.com or in.in
  if (labels.length >= 2) {
    if (labels[labels.length - 1] === labels[labels.length - 2]) return false;
  }

  // Recognize common two-part public suffixes (only include ones we want to allow)
  const twoPartTLDs = new Set(['co.in', 'com.au', 'co.uk']);
  let tldPartsLen = 1;
  const lastTwo = labels.slice(-2).join('.');
  if (twoPartTLDs.has(lastTwo)) tldPartsLen = 2;

  // Determine registrable domain label index
  const registrableIndex = labels.length - tldPartsLen - 1; // index of domain (company)
  if (registrableIndex < 0) return false; // domain missing

  const subdomainCount = registrableIndex; // number of labels before registrable domain
  if (subdomainCount > 1) return false; // allow at most one subdomain (mail.company.com)

  // Prevent fake nested domains like company.com.xyz.com or vikal.co.in.nejkwnjk.com
  // If there are labels beyond registrableIndex + 1 + (tldPartsLen-1), it's suspicious
  const maxAllowedLabels = 1 + 1 + tldPartsLen; // subdomain(1) + domain(1) + tldParts
  if (labels.length > maxAllowedLabels) return false;

  return true;
}
