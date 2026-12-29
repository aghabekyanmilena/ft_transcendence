import { useState, type FormEvent, type ReactNode } from 'react';

interface Props {
  title: string;
  buttonText: string;
  onSubmit: () => Promise<void>; // may throw an Error, its message is shown
  children: ReactNode; // the input fields
  footer: ReactNode;
}

// The parts login and register have in common: the box, the button and the error message.
export function AuthForm({ title, buttonText, onSubmit, children, footer }: Props) {
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // no full page reload
    setError('');
    setSending(true);
    try {
      await onSubmit();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-neutral-950 p-4 text-neutral-100">
      <p className="text-3xl font-bold">SoundSpace</p>
      {/* noValidate: show our own messages instead of the browser's */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-neutral-800 bg-neutral-900/50 p-6"
      >
        <h1 className="text-xl font-semibold">{title}</h1>
        {children}
        {error && (
          <p role="alert" className="rounded-md bg-red-950 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className="cursor-pointer rounded-md bg-emerald-500 px-3 py-2 font-semibold text-neutral-950 hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-default disabled:opacity-60"
        >
          {buttonText}
        </button>
      </form>
      <p className="text-sm text-neutral-400">{footer}</p>
    </main>
  );
}
