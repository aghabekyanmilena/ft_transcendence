import type { FastifyInstance } from 'fastify';
import { Prisma } from '@prisma/client';
import argon2 from 'argon2';
import { usernameRule } from '../auth/auth.schemas.js';
import { accountFields, startSession } from '../auth/auth.session.js';
import { requireAuth } from '../auth/require-auth.js';
import { passwordSchema, profileSchema, type PasswordBody, type ProfileBody } from './users.schemas.js';

// What everyone may see about a user. Never add email or passwordHash.
export const profileFields = {
  id: true,
  username: true,
  displayName: true,
  bio: true,
  avatarFile: true,
  createdAt: true,
} as const;

// All paths below start with /api/users (see app.ts).
// As in auth.routes.ts, normal refusals are status 200 with { user: null, message }.
export async function usersRoutes(app: FastifyInstance) {
  // Every route in this file needs a logged-in user.
  app.addHook('preHandler', requireAuth);

  app.get<{ Params: { username: string } }>('/:username', async (request) => {
    const { username } = request.params;
    if (!new RegExp(usernameRule.pattern).test(username)) return { user: null };

    const user = await app.prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: profileFields,
    });
    return { user }; // null when nobody has this username
  });

  // The id comes from the session, never from the request, so users can only edit
  // themselves. The fields are listed one by one, so nobody can also send passwordHash.
  app.patch<{ Body: ProfileBody }>('/me', { schema: profileSchema }, async (request) => {
    const { displayName, username, bio } = request.body;
    try {
      const user = await app.prisma.user.update({
        where: { id: request.user!.id },
        data: {
          displayName: displayName?.trim(), // undefined = Prisma leaves it unchanged
          username: username?.toLowerCase(),
          bio: bio?.trim(),
        },
        select: accountFields,
      });
      return { user };
    } catch (err) {
      // P2002 = a @unique rule was broken; username is the only unique field here
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        return { user: null, message: 'This username is already taken' };
      }
      throw err;
    }
  });

  app.put<{ Body: PasswordBody }>(
    '/me/password',
    { schema: passwordSchema, config: { rateLimit: { max: 10, timeWindow: '1 minute' } } },
    async (request, reply) => {
      const { currentPassword, newPassword } = request.body;
      const id = request.user!.id;

      // Ask for the old password, so someone who finds an open laptop cannot take over
      // the account.
      const { passwordHash } = await app.prisma.user.findUniqueOrThrow({
        where: { id },
        select: { passwordHash: true },
      });
      if (!(await argon2.verify(passwordHash, currentPassword))) {
        return { user: null, message: 'Your current password is wrong' };
      }

      // Save the new password and log out every browser, both or neither (transaction).
      // Then give this browser a new session, so only the others have to log in again.
      const newHash = await argon2.hash(newPassword);
      await app.prisma.$transaction([
        app.prisma.user.update({ where: { id }, data: { passwordHash: newHash } }),
        app.prisma.session.deleteMany({ where: { userId: id } }),
      ]);
      await startSession(request, reply, id);
      return { user: request.user };
    },
  );
}
