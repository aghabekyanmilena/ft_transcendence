import { Link } from 'react-router';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../features/auth/AuthContext';

// Placeholder until Arina's app shell (sidebar, player) is ready.
export function HomePage() {
  const { user, logout } = useAuth();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 p-4 text-neutral-100">
      <h1 className="text-4xl font-bold">SoundSpace</h1>
      {user && <Avatar user={user} className="size-16" />}
      <p className="max-w-full break-words text-neutral-300">You are logged in as {user?.displayName}.</p>
      <nav className="flex gap-4">
        <Link to={`/users/${user?.username}`} className="text-emerald-400 underline">
          My profile
        </Link>
        <Link to="/settings" className="text-emerald-400 underline">
          Settings
        </Link>
      </nav>
      <button
        type="button"
        onClick={logout}
        className="cursor-pointer rounded-md border border-neutral-600 px-4 py-2 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-emerald-400"
      >
        Log out
      </button>
    </main>
  );
}
