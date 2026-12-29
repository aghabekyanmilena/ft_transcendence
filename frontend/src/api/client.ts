// Every call to our backend goes through here, so errors are handled in one place.
// The browser adds the session cookie by itself.
//
//   const { user } = await api<{ user: User }>('GET', '/api/auth/me');
export async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Some answers have no JSON: 204 has no body, and nginx sends HTML if the backend is down.
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message ?? 'Something went wrong. Please try again.');
  return data as T;
}
