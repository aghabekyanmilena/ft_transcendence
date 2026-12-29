// Same rules as backend/src/modules/users/users.schemas.ts: change both.
// Each function returns an error message, or '' when the value is fine.

export function checkDisplayName(displayName: string) {
  if (!displayName.trim()) return 'Enter a name';
  if ([...displayName].length > 50) return 'Use at most 50 characters';
  if (/[\x00-\x1f]/.test(displayName)) return 'Tabs and line breaks are not allowed';
  return '';
}

export function checkBio(bio: string) {
  const length = [...bio].length;
  if (length > 300) return `Use at most 300 characters (now ${length})`;
  return '';
}
