// Usage in a route: `throw httpError(409, 'This email is already registered')`.
// Fastify answers with that status and { statusCode, error, message }.
export function httpError(statusCode: number, message: string) {
  return Object.assign(new Error(message), { statusCode });
}
