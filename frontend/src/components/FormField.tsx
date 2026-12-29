import type { InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  error?: string;
}

// A label, an input and its error message. The aria attributes let screen readers
// announce the error together with the input.
export function FormField({ name, label, error, ...inputProps }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-medium text-neutral-200">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className="rounded-md border border-neutral-600 bg-neutral-900 px-3 py-2 text-neutral-100 focus:outline-2 focus:outline-emerald-400 aria-invalid:border-red-400"
        {...inputProps}
      />
      {error && (
        <p id={`${name}-error`} className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
