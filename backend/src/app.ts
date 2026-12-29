import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import { PrismaClient } from '@prisma/client';
import { authRoutes } from './modules/auth/auth.routes.js';
import { avatarRoutes } from './modules/users/avatar.routes.js';
import { usersRoutes } from './modules/users/users.routes.js';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

export async function buildApp() {
  // Requests arrive through nginx, which terminates HTTPS and tells us the client's IP
  // address. Trust only that nearest proxy (hop 0): with `true`, a client could fake its
  // IP address and avoid the rate limit. Safe because only nginx can reach this server.
  const app = Fastify({ logger: true, trustProxy: (_address, hop) => hop === 0 });

  const prisma = new PrismaClient();
  app.decorate('prisma', prisma);
  app.addHook('onClose', async () => {
    await prisma.$disconnect();
  });

  await app.register(cookie);
  await app.register(multipart); // file uploads, see lib/upload.ts
  await app.register(rateLimit, { global: false }); // only routes that ask for it
  app.decorateRequest('user', null); // filled in by requireAuth

  app.get('/api/health', async () => {
    await app.prisma.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  });

  // Feature modules (src/modules/*) and the WebSocket server (src/ws) are registered here.
  await app.register(authRoutes, { prefix: '/api/auth' });
  await app.register(usersRoutes, { prefix: '/api/users' });
  await app.register(avatarRoutes, { prefix: '/api/users' });

  return app;
}
