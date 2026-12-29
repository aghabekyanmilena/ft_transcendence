import { createHash, randomBytes } from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';

const COOKIE_NAME = 'session';
const SESSION_SECONDS = 7 * 24 * 60 * 60; // 7 days

const cookieOptions = {
  path: '/',
  httpOnly: true, // JavaScript cannot read it, so an XSS bug cannot steal it
  secure: true, // sent over HTTPS only (browsers make an exception for localhost)
  sameSite: 'lax', // not sent with POST requests coming from other websites (CSRF)
} as const;

// What users may see about THEMSELVES. It includes the email, so for other people use
// profileFields (modules/users/users.routes.ts). Never add passwordHash.
export const accountFields = {
  id: true,
  email: true,
  username: true,
  displayName: true,
  bio: true,
  avatarFile: true,
  createdAt: true,
} as const;

export interface SessionUser {
  id: number;
  email: string;
  username: string;
  displayName: string;
  bio: string;
  avatarFile: string | null;
  createdAt: Date;
}

// A fast hash is enough here: the token is 32 random bytes, so it cannot be guessed.
// Passwords are different, people choose weak ones, so they need slow argon2.
function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function startSession(request: FastifyRequest, reply: FastifyReply, userId: number) {
  const { prisma } = request.server;
  const token = randomBytes(32).toString('hex');
  const now = Date.now();

  // Clean up this user's expired sessions, so the table does not grow forever.
  await prisma.session.deleteMany({ where: { userId, expiresAt: { lte: new Date(now) } } });
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt: new Date(now + SESSION_SECONDS * 1000) },
  });
  reply.setCookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_SECONDS });
}

// Who sent this request? Returns null when nobody is logged in.
export async function findSessionUser(request: FastifyRequest): Promise<SessionUser | null> {
  const token = request.cookies[COOKIE_NAME];
  if (!token) return null;

  const session = await request.server.prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { expiresAt: true, user: { select: accountFields } },
  });
  if (!session || session.expiresAt <= new Date()) return null;
  return session.user;
}

export async function endSession(request: FastifyRequest, reply: FastifyReply) {
  const token = request.cookies[COOKIE_NAME];
  if (token) {
    // deleteMany, not delete: no error if the session is already gone
    await request.server.prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  reply.clearCookie(COOKIE_NAME, cookieOptions);
}
