import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { FormField } from '../../components/FormField';
import { AuthForm } from './AuthForm';
import { useAuth } from './AuthContext';
import { checkEmail, checkNewPassword, checkUsername } from './validation';

export function RegisterPage() {
  const { register } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', username: '', password: '' });

  async function handleSubmit() {
    const found = {
      email: checkEmail(email.trim()),
      username: checkUsername(username.trim()),
      password: checkNewPassword(password),
    };
    setErrors(found);
    if (found.email || found.username || found.password) return;
    await register(email.trim(), username.trim(), password);
  }

  return (
    <AuthForm
      title="Create an account"
      buttonText="Create account"
      onSubmit={handleSubmit}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="text-emerald-400 underline">
            Log in
          </Link>
        </>
      }
    >
      <FormField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={errors.email}
      />
      <FormField
        name="username"
        label="Username"
        autoComplete="username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        error={errors.username}
      />
      <FormField
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />
    </AuthForm>
  );
}
