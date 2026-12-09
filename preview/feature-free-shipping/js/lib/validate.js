// Form validation shared by the newsletter, checkout and contact forms.

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]*$/.test(value.trim());
}

export function isPhone(value) {
  return /^\d{10}$/.test(value.trim());
}

export function isZip(value) {
  return value.trim().length === 5;
}

export function required(value) {
  return value.trim().length > 0;
}
