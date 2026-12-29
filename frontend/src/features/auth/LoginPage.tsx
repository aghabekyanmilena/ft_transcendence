import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { FormField } from '../../components/FormField';
import { AuthForm } from './AuthForm';
import { useAuth } from './AuthContext';
import { checkEmail } from './validation';

export function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '' });

  async function handleSubmit() {
    const found = {
      email: checkEmail(email.trim()),
      password: password ? '' : 'Enter your password',
    };
    setErrors(found);
    if (found.email || found.password) return;
    await login(email.trim(), password);
  }

  return (
    <AuthForm
      title="Log in"
      buttonText="Log in"
      onSubmit={handleSubmit}
      footer={
        <>
          New here?{' '}
          <Link to="/register" state={location.state} className="text-emerald-400 underline">
            Create an account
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
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />
    </AuthForm>
  );
}
