import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../../api/client';

export interface User {
  id: number;
  email: string;
  username: string;
  displayName: string;
  bio: string;
  avatarFile: string | null; // show it with <Avatar />
  createdAt: string;
}

export interface ProfileChanges {
  displayName: string;
  username: string;
  bio: string;
}

// `message` explains why `user` is null, e.g. "Wrong email or password".
interface AuthAnswer {
  user: User | null;
  message?: string;
}

interface Auth {
  user: User | null;
  loading: boolean; // true until we know if someone is logged in
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (changes: ProfileChanges) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  uploadAvatar: (file: File) => Promise<void>;
  removeAvatar: () => Promise<void>;
}

const AuthContext = createContext<Auth | null>(null);

// Wraps the whole app (see App.tsx) and remembers who is logged in.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On page load, ask the backend who we are. JavaScript cannot read the HttpOnly cookie,
  // so this is the only way to know, and it is what keeps you logged in after a refresh.
  useEffect(() => {
    api<AuthAnswer>('GET', '/api/auth/me')
      .then((answer) => setUser(answer.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // Throws an Error with a message for the user; the forms catch it and show it.
  async function sendForm(method: string, path: string, body?: object) {
    const answer = await api<AuthAnswer>(method, path, body);
    if (!answer.user) throw new Error(answer.message);
    setUser(answer.user);
  }

  const auth: Auth = {
    user,
    loading,
    login: (email, password) => sendForm('POST', '/api/auth/login', { email, password }),
    register: (email, username, password) =>
      sendForm('POST', '/api/auth/register', { email, username, password }),
    logout: async () => {
      await api('POST', '/api/auth/logout');
      setUser(null);
    },
    updateProfile: (changes) => sendForm('PATCH', '/api/users/me', changes),
    changePassword: (currentPassword, newPassword) =>
      sendForm('PUT', '/api/users/me/password', { currentPassword, newPassword }),
    uploadAvatar: (file) => {
      const form = new FormData();
      form.append('file', file);
      return sendForm('PUT', '/api/users/me/avatar', form);
    },
    removeAvatar: () => sendForm('DELETE', '/api/users/me/avatar'),
  };

  return <AuthContext value={auth}>{children}</AuthContext>;
}

// In any component: const { user, logout } = useAuth();
export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>');
  return auth;
}
