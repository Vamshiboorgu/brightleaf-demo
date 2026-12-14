// Form validation shared by the newsletter, checkout and contact forms.

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

// Digits only after stripping spaces, dashes, dots and brackets.
export function isPhone(value) {
  return /^\d{10}$/.test(value.replace(/\D/g, ""));
}

export function isZip(value) {
  return /^\d{5}$/.test(value.trim());
}

export function required(value) {
  return value.trim().length > 0;
}
