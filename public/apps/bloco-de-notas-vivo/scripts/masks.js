export const MASK_PATTERNS = {
  CPF: '000.000.000-00',
  'TAX ID': '000.000.000-00',
  'NÚMERO': '(00)0 0000-0000',
  PHONE: '(00)0 0000-0000',
  'PORT NUM': '(00)0 0000-0000',
  'NUM PORT': '(00)0 0000-0000',
  'NUM PORT DELE': '(00)0 0000-0000',
  'NUM PORT DELA': '(00)0 0000-0000',
  'NUM DELE': '(00)0 0000-0000',
  'NUM DELA': '(00)0 0000-0000',
  'DATA NASC': '00/00/0000',
  DOB: '00/00/0000',
  'BIRTH DATE': '00/00/0000',
  IMEI: '000000000000000',
  ICCID: '00000000000000000000',
  CEP: '00000-000',
  ZIP: '00000-000',
  EID: '00000000000000000000000000000000',
  '360': '0000000000000000',
  GED: '0000000000000000',
  'NUM CASA': '000000000000',
  'HOUSE NO': '000000000000',
};

export function createMask() {
  if (typeof $ === 'undefined' || typeof $.fn.mask !== 'function') {
    return;
  }

  Object.keys(MASK_PATTERNS).forEach((name) => {
    $(`input[name="${name}"]`).mask(MASK_PATTERNS[name]);
  });
}
