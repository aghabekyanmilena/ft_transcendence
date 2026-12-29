interface Props {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  maxLength?: number;
  multiline?: boolean; // a bigger box for longer text
}

// A label, an input and its error message. The aria attributes let screen readers
// announce the error together with the input.
export function FormField({ label, error, type = 'text', multiline, onChange, ...rest }: Props) {
  const errorId = `${rest.name}-error`;
  const attributes = {
    ...rest,
    id: rest.name,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    className:
      'rounded-md border border-neutral-600 bg-neutral-900 px-3 py-2 text-neutral-100 focus:outline-2 focus:outline-emerald-400 aria-invalid:border-red-400',
  };

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={rest.name} className="text-sm font-medium text-neutral-200">
        {label}
      </label>
      {multiline ? (
        <textarea {...attributes} rows={4} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...attributes} type={type} onChange={(event) => onChange(event.target.value)} />
      )}
      {error && (
        <p id={errorId} className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
