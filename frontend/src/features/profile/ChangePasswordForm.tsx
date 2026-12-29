import { useState } from 'react';
import { FormBox } from '../../components/FormBox';
import { FormField } from '../../components/FormField';
import { useAuth } from '../auth/AuthContext';
import { checkNewPassword } from '../auth/validation';

export function ChangePasswordForm() {
  const { user, changePassword } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [errors, setErrors] = useState({ current: '', next: '' });

  async function handleSubmit() {
    const found = {
      current: current ? '' : 'Enter your current password',
      next: checkNewPassword(next),
    };
    setErrors(found);
    if (found.current || found.next) return;
    await changePassword(current, next);
    setCurrent('');
    setNext('');
    return 'Password changed. Your other devices were logged out.';
  }

  return (
    <FormBox title="Change password" buttonText="Change password" onSubmit={handleSubmit}>
      {/* Invisible: tells password managers which account to update */}
      <input type="email" name="account" autoComplete="username" value={user?.email} readOnly hidden />
      <FormField
        name="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        value={current}
        onChange={setCurrent}
        error={errors.current}
      />
      <FormField
        name="newPassword"
        label="New password"
        type="password"
        autoComplete="new-password"
        value={next}
        onChange={setNext}
        error={errors.next}
      />
    </FormBox>
  );
}
