import { useState, type FormEvent, type ReactNode } from 'react';

interface Props {
  title: string;
  buttonText: string;
  // Return a text to show it as a success message. Throw an Error to show its message.
  onSubmit: () => Promise<string | void>;
  children: ReactNode; // the input fields
}

// What all our forms have in common: the box, the button, and the result message.
export function FormBox({ title, buttonText, onSubmit, children }: Props) {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // no full page reload
    setError('');
    setSuccess('');
    setSending(true);
    try {
      setSuccess((await onSubmit()) ?? '');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  // noValidate: show our own messages instead of the browser's
  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-neutral-800 bg-neutral-900/50 p-6"
    >
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
      {error && (
        <p role="alert" className="rounded-md bg-red-950 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="rounded-md bg-emerald-950 px-3 py-2 text-sm text-emerald-200">
          {success}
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
  );
}
