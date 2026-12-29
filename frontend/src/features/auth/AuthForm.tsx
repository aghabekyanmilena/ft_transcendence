import type { ReactNode } from 'react';
import { FormBox } from '../../components/FormBox';

interface Props {
  title: string;
  buttonText: string;
  onSubmit: () => Promise<void>;
  children: ReactNode; // the input fields
  footer: ReactNode;
}

// The page around the login and register forms.
export function AuthForm({ footer, ...form }: Props) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-neutral-950 p-4 text-neutral-100">
      <h1 className="text-3xl font-bold">SoundSpace</h1>
      <FormBox {...form} />
      <p className="text-sm text-neutral-400">{footer}</p>
    </main>
  );
}
