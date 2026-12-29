import type { FastifyInstance } from 'fastify';
import { Prisma } from '@prisma/client';
import argon2 from 'argon2';
import { loginSchema, registerSchema, type LoginBody, type RegisterBody } from './auth.schemas.js';
import { accountFields, endSession, findSessionUser, startSession } from './auth.session.js';

// Slows down password guessing: 10 tries per minute per IP address, then 429.
const rateLimit = { max: 10, timeWindow: '1 minute' };

// All paths below start with /api/auth (see app.ts).
//
// "Wrong password" and "email taken" are normal answers here, not HTTP errors: status 200
// with { user: null, message }. Chrome prints every 4xx answer as an error in the console,
// and the subject wants a clean console.
export async function authRoutes(app: FastifyInstance) {
  // Compared against when the email is unknown, see /login.
  const dummyHash = await argon2.hash('no user has this password');

  app.post<{ Body: RegisterBody }>(
    '/register',
    { schema: registerSchema, config: { rateLimit } },
    async (request, reply) => {
      const email = request.body.email.toLowerCase();
      const username = request.body.username.toLowerCase();
      // argon2id by default; the random salt is stored inside the hash string
      const passwordHash = await argon2.hash(request.body.password);

      try {
        const user = await app.prisma.user.create({
          data: { email, username, passwordHash, displayName: request.body.username },
          select: accountFields,
        });
        await startSession(request, reply, user.id);
        return reply.code(201).send({ user });
      } catch (err) {
        // P2002 = a @unique rule was broken. We do not check "is it taken?" before
        // creating: two people could pass that check at the same moment. The database
        // accepts only one of them.
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
          const taken = String(err.meta?.target).includes('email') ? 'email' : 'username';
          return { user: null, message: `This ${taken} is already taken` };
        }
        throw err;
      }
    },
  );

  app.post<{ Body: LoginBody }>(
    '/login',
    { schema: loginSchema, config: { rateLimit } },
    async (request, reply) => {
      const found = await app.prisma.user.findUnique({
        where: { email: request.body.email.toLowerCase() },
        select: { ...accountFields, passwordHash: true },
      });

      // Always do the slow check, even for an unknown email. Otherwise the faster answer
      // would tell an attacker which emails have an account.
      const passwordOk = await argon2.verify(found?.passwordHash ?? dummyHash, request.body.password);
      if (!found || !passwordOk) return { user: null, message: 'Wrong email or password' };

      await startSession(request, reply, found.id);
      const { passwordHash, ...user } = found; // leave the hash out of the answer
      return { user };
    },
  );

  app.post('/logout', async (request, reply) => {
    await endSession(request, reply);
    return reply.code(204).send();
  });

  // The frontend calls this on each page load. { user: null } means logged out.
  app.get('/me', async (request) => {
    return { user: await findSessionUser(request) };
  });
}
