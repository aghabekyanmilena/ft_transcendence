import { newPasswordRule, usernameRule } from '../auth/auth.schemas.js';

// Same rules as frontend/src/features/profile/validation.ts: change both.

export interface ProfileBody {
  displayName?: string;
  username?: string;
  bio?: string;
}

export interface PasswordBody {
  currentPassword: string;
  newPassword: string;
}

// PATCH: every field is optional, and only the ones that are sent change.
export const profileSchema = {
  body: {
    type: 'object',
    properties: {
      // One line with at least one visible character
      displayName: { type: 'string', maxLength: 50, pattern: '^[^\\x00-\\x1f]*$', allOf: [{ pattern: '\\S' }] },
      username: usernameRule,
      // Any text, but PostgreSQL cannot store the character \0
      bio: { type: 'string', maxLength: 300, pattern: '^[^\\x00]*$' },
    },
  },
};

export const passwordSchema = {
  body: {
    type: 'object',
    required: ['currentPassword', 'newPassword'],
    properties: {
      currentPassword: { type: 'string', maxLength: 128 },
      newPassword: newPasswordRule,
    },
  },
};
