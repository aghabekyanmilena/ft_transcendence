// Same rules as backend/src/modules/auth/auth.schemas.ts: change both. These give quick
// feedback; the backend checks again, because anyone can call the API without this page.
// Each function returns an error message, or '' when the value is fine.

export function checkEmail(email: string) {
  if (!email) return 'Enter your email';
  if (email.length > 254) return 'This email is too long';
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(email)) {
    return 'Enter a valid email, like name@example.com';
  }
  return '';
}

export function checkUsername(username: string) {
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return 'Use 3 to 20 letters, numbers or underscores';
  }
  return '';
}

export function checkNewPassword(password: string) {
  const length = [...password].length; // counts an emoji as one character, like the backend
  if (length < 8) return 'Use at least 8 characters';
  if (length > 128) return 'Use at most 128 characters';
  return '';
}
