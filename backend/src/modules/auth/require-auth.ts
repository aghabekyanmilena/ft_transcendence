import type { FastifyRequest } from 'fastify';
import { httpError } from '../../lib/http-error.js';
import { findSessionUser, type SessionUser } from './auth.session.js';

declare module 'fastify' {
  interface FastifyRequest {
    user: SessionUser | null; // set by requireAuth
  }
}

// Protects a route: without a valid session the request stops here with 401.
//
//   app.get('/api/songs', { preHandler: requireAuth }, async (request) => {
//     const userId = request.user!.id; // "!" is safe because requireAuth ran first
//   });
export async function requireAuth(request: FastifyRequest) {
  request.user = await findSessionUser(request);
  if (!request.user) throw httpError(401, 'You must be logged in');
}
