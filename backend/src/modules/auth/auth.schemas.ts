// Fastify checks request bodies against these before our code runs, and answers 400 if
// they do not match. Same rules as frontend/src/features/auth/validation.ts: change both.

export interface RegisterBody {
  email: string;
  username: string;
  password: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

// Also used by modules/users/users.schemas.ts
export const usernameRule = { type: 'string', pattern: '^[a-zA-Z0-9_]{3,20}$' };
export const newPasswordRule = { type: 'string', minLength: 8, maxLength: 128 };

const email = {
  type: 'string',
  pattern: '^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)+$',
  maxLength: 254,
};

export const registerSchema = {
  body: {
    type: 'object',
    required: ['email', 'username', 'password'],
    properties: {
      email,
      username: usernameRule,
      password: newPasswordRule,
    },
  },
};

// No minimum password length here: a wrong password should get "wrong email or password".
export const loginSchema = {
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email,
      password: { type: 'string', maxLength: 128 },
    },
  },
};
