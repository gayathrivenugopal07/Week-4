export const cleanText = value => typeof value === 'string' ? value.trim() : '';
export const cleanEmail = value => cleanText(value).toLowerCase();
export const validEmail = email => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function registrationError({ name, email, password }) {
  if (!name || name.length > 60) return 'Enter a name of 1 to 60 characters.';
  if (!validEmail(email)) return 'Enter a valid email address.';
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return 'Password must have at least 8 characters and at most 72 UTF-8 bytes.';
  }
  return null;
}
