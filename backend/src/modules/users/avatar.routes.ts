import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import { deleteUpload, findImageExtension, saveUpload, STORAGE_DIR } from '../../lib/upload.js';
import { accountFields, type SessionUser } from '../auth/auth.session.js';
import { requireAuth } from '../auth/require-auth.js';

const FOLDER = 'avatars';
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB, same as frontend/src/features/profile/validation.ts

// All paths below start with /api/users (see app.ts).
export async function avatarRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.put('/me/avatar', async (request) => {
    const upload = await saveUpload(request, {
      folder: FOLDER,
      maxBytes: MAX_BYTES,
      findExtension: findImageExtension,
    });
    if ('error' in upload) return { user: null, message: upload.error };
    return { user: await replaceAvatar(request.user!, upload.fileName) };
  });

  app.delete('/me/avatar', async (request) => {
    return { user: await replaceAvatar(request.user!, null) };
  });

  // Saves the new file name (null = default picture) and deletes the old file.
  async function replaceAvatar({ id }: SessionUser, avatarFile: string | null) {
    const { oldFile, user } = await app.prisma.$transaction(async (tx) => {
      // FOR UPDATE locks this user's row until the transaction ends. If two tabs upload at
      // the same moment, the second waits here and then sees the first one's file as the
      // old one. Without the lock, that file would stay on the disk forever.
      const [row] = await tx.$queryRaw<{ avatarFile: string | null }[]>`
        SELECT "avatarFile" FROM users WHERE id = ${id} FOR UPDATE`;
      const user = await tx.user.update({ where: { id }, data: { avatarFile }, select: accountFields });
      return { oldFile: row.avatarFile, user };
    });
    // Only after the database is saved, so no user ever points to a missing picture.
    if (oldFile) await deleteUpload(FOLDER, oldFile);
    return user;
  }

  app.get<{ Params: { file: string } }>('/avatars/:file', async (request, reply) => {
    const { file } = request.params;
    // Only names that saveUpload creates. This also refuses "../../etc/passwd".
    const valid = /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(file);
    const image = valid && (await readFile(path.join(STORAGE_DIR, FOLDER, file)).catch(() => null));
    // The picture was replaced a moment ago: show the default one, not a broken image.
    if (!image) return reply.redirect('/default-avatar.svg');

    const extension = path.extname(file).slice(1);
    return reply
      .type(extension === 'jpg' ? 'image/jpeg' : `image/${extension}`)
      .header('X-Content-Type-Options', 'nosniff') // the browser must not guess another type
      // A new picture always gets a new name, so the browser can keep this one forever.
      .header('Cache-Control', 'private, max-age=31536000, immutable')
      .send(image);
  });
}
