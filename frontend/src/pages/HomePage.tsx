import { useAuth } from '../features/auth/AuthContext';

// Placeholder until Arina's app shell (sidebar, player) is ready.
export function HomePage() {
  const { user, logout } = useAuth();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 p-4 text-neutral-100">
      <h1 className="text-4xl font-bold">SoundSpace</h1>
      <p className="text-neutral-300">You are logged in as {user?.username}.</p>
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
