import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../../api/client';
import { Avatar } from '../../components/Avatar';
import { useAuth, type User } from '../auth/AuthContext';

type Profile = Omit<User, 'email'>; // the backend never sends other people's email

// /users/:username, for your own profile and for other people's.
export function ProfilePage() {
  const { username } = useParams();
  const { user: me } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState('Loading…'); // shown while there is no profile

  useEffect(() => {
    // If you open another profile before this answer arrives, ignore the old answer.
    let ignore = false;
    setProfile(null);
    setMessage('Loading…');
    api<{ user: Profile | null }>('GET', `/api/users/${encodeURIComponent(username!)}`)
      .then(({ user }) => {
        if (ignore) return;
        setProfile(user);
        if (!user) setMessage('This user does not exist.');
      })
      .catch((err: Error) => {
        if (!ignore) setMessage(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [username]);

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 bg-neutral-950 p-4 py-10 text-neutral-100">
      {profile ? (
        <section className="flex w-full max-w-lg flex-col gap-3 rounded-xl border border-neutral-800 bg-neutral-900/50 p-6">
          <div className="flex items-center gap-4">
            <Avatar user={profile} className="size-24" />
            <div className="min-w-0">
              <h1 className="text-3xl font-bold break-words">{profile.displayName}</h1>
              <p className="text-neutral-400">@{profile.username}</p>
            </div>
          </div>
          {/* React escapes text, so HTML in a bio is shown as text and never runs */}
          <p className="break-words whitespace-pre-line">{profile.bio || 'No bio yet.'}</p>
          <p className="text-sm text-neutral-400">
            Joined{' '}
            {new Date(profile.createdAt).toLocaleDateString('en', { month: 'long', year: 'numeric' })}
          </p>
          {profile.id === me?.id && (
            <Link to="/settings" className="text-emerald-400 underline">
              Edit profile
            </Link>
          )}
        </section>
      ) : (
        <p>{message}</p>
      )}
      <Link to="/" className="text-emerald-400 underline">
        Home
      </Link>
    </main>
  );
}
