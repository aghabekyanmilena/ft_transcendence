import Fastify from 'fastify';
import { PrismaClient } from '@prisma/client';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

export async function buildApp() {
  // trustProxy: requests arrive through nginx, which terminates HTTPS
  const app = Fastify({ logger: true, trustProxy: true });

  const prisma = new PrismaClient();
  app.decorate('prisma', prisma);
  app.addHook('onClose', async () => {
    await prisma.$disconnect();
  });

  app.get('/api/health', async () => {
    await app.prisma.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  });

  // Feature modules (src/modules/*) and the WebSocket server (src/ws) are registered here.

  return app;
}
