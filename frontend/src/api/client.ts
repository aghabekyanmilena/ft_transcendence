// Every call to our backend goes through here, so errors are handled in one place.
// The browser adds the session cookie by itself.
//
//   const { user } = await api<{ user: User }>('GET', '/api/auth/me');
//
// `body` is sent as JSON, except FormData (file uploads), which the browser encodes itself.
export async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const options: RequestInit = { method };
  if (body instanceof FormData) {
    options.body = body;
  } else if (body) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }
  const response = await fetch(path, options);

  // Some answers have no JSON: 204 has no body, and nginx sends HTML if the backend is down.
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message ?? 'Something went wrong. Please try again.');
  return data as T;
}
