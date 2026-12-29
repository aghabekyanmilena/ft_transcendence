import { useState, type ChangeEvent } from 'react';
import { Avatar } from '../../components/Avatar';
import { useAuth, type User } from '../auth/AuthContext';
import { avatarTypes, checkAvatar } from './validation';

// The picture is uploaded as soon as it is chosen, so there is no save button.
export function AvatarSettings({ user }: { user: User }) {
  const { uploadAvatar, removeAvatar } = useAuth();
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function run(action: () => Promise<void>) {
    setError('');
    setSending(true);
    try {
      await action();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  function handleChoose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ''; // so choosing the same file again also counts as a change
    if (!file) return;
    const problem = checkAvatar(file);
    if (problem) setError(problem);
    else run(() => uploadAvatar(file));
  }

  return (
    <section className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-neutral-800 bg-neutral-900/50 p-6">
      <h2 className="text-xl font-semibold">Picture</h2>
      <div className="flex items-center gap-4">
        <Avatar user={user} className="size-20" />
        <div className="flex flex-col items-start gap-2">
          {/* The real file input is invisible (sr-only) but still works with the keyboard */}
          <label className="relative cursor-pointer rounded-md bg-emerald-500 px-3 py-2 font-semibold text-neutral-950 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-400 hover:bg-emerald-400 has-disabled:cursor-default has-disabled:opacity-60">
            {sending ? 'Please wait…' : 'Choose a picture'}
            <input
              type="file"
              name="avatar"
              accept={avatarTypes.join(',')}
              disabled={sending}
              onChange={handleChoose}
              className="sr-only"
            />
          </label>
          {user.avatarFile && (
            <button
              type="button"
              disabled={sending}
              onClick={() => run(removeAvatar)}
              className="cursor-pointer text-sm text-neutral-300 underline focus-visible:outline-2 focus-visible:outline-emerald-400"
            >
              Remove picture
            </button>
          )}
        </div>
      </div>
      <p className="text-sm text-neutral-400">JPEG, PNG or WebP, up to 2 MB.</p>
      {error && (
        <p role="alert" className="rounded-md bg-red-950 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}
    </section>
  );
}
