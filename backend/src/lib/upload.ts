import { randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, open, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import type { FastifyRequest } from 'fastify';
import { httpError } from './http-error.js';

export const STORAGE_DIR = process.env.STORAGE_DIR ?? './storage';

interface UploadRules {
  folder: string; // inside STORAGE_DIR, e.g. 'avatars'
  maxBytes: number;
  // Gets the first 16 bytes of the file. Returns its extension, or null to refuse it.
  findExtension: (start: Buffer) => string | null;
}

// Saves the one file sent in a multipart/form-data request, under a new random name.
// Shared by every upload (avatars, covers, music).
//
//   const upload = await saveUpload(request, { folder: 'covers', maxBytes, findExtension });
//   if ('error' in upload) return { song: null, message: upload.error };
//   // save upload.fileName in the database
export async function saveUpload(
  request: FastifyRequest,
  { folder, maxBytes, findExtension }: UploadRules,
): Promise<{ fileName: string } | { error: string }> {
  const upload = await request.file({
    limits: { fileSize: maxBytes, files: 1 },
    throwFileSizeLimit: false, // we check `truncated` below instead
  });
  if (!upload) throw httpError(400, 'No file was sent');

  // Never use the name the user sent: it could be "../../app/server.js".
  const id = randomUUID();
  const tempPath = path.join(STORAGE_DIR, folder, `${id}.tmp`);
  await mkdir(path.dirname(tempPath), { recursive: true });

  try {
    // Write to disk piece by piece, so a big file does not fill the memory.
    await pipeline(upload.file, createWriteStream(tempPath));
    if (upload.file.truncated) {
      return { error: `The file is too big, the limit is ${maxBytes / 1024 / 1024} MB` };
    }

    const extension = findExtension(await readStart(tempPath));
    if (!extension) return { error: 'This type of file is not allowed' };

    const fileName = `${id}.${extension}`;
    await rename(tempPath, path.join(STORAGE_DIR, folder, fileName));
    return { fileName };
  } finally {
    // After a success the .tmp file is already renamed, and `force` ignores that.
    await rm(tempPath, { force: true });
  }
}

export async function deleteUpload(folder: string, fileName: string) {
  await rm(path.join(STORAGE_DIR, folder, fileName), { force: true });
}

async function readStart(filePath: string) {
  const file = await open(filePath);
  try {
    const { buffer, bytesRead } = await file.read(Buffer.alloc(16), 0, 16, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await file.close();
  }
}

// Every image format starts with fixed bytes. The extension and the type sent by the
// browser can be faked by renaming a file, these cannot. SVG is not in the list on
// purpose: it can contain scripts.
export function findImageExtension(start: Buffer) {
  const hex = start.toString('hex');
  if (hex.startsWith('ffd8ff')) return 'jpg';
  if (hex.startsWith('89504e470d0a1a0a')) return 'png';
  // "RIFF", 4 bytes with the file size, "WEBP"
  if (hex.startsWith('52494646') && hex.slice(16, 24) === '57454250') return 'webp';
  return null;
}
