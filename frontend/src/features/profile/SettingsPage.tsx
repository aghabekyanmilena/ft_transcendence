import { Link } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { AvatarSettings } from './AvatarSettings';
import { ChangePasswordForm } from './ChangePasswordForm';
import { EditProfileForm } from './EditProfileForm';

export function SettingsPage() {
  const { user } = useAuth();
  if (!user) return null; // cannot happen inside LoggedInOnly, but TypeScript does not know

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 bg-neutral-950 p-4 py-10 text-neutral-100">
      <h1 className="text-3xl font-bold">Settings</h1>
      <Link to={`/users/${user.username}`} className="text-emerald-400 underline">
        View my profile
      </Link>
      <AvatarSettings user={user} />
      <EditProfileForm user={user} />
      <ChangePasswordForm />
    </main>
  );
}
