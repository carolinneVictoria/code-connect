import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const MAX_THUMBNAIL_BYTES = 2 * 1024 * 1024;
export const THUMBNAIL_MIME = /^image\/(png|jpeg|webp)$/;
export const UPLOADS_URL_PREFIX = '/uploads';

const EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

/** Lido a cada chamada para que os testes possam apontar para um diretório temporário. */
export const uploadsDir = () => resolve(process.env.UPLOADS_DIR ?? 'uploads');

/** Grava a thumbnail já validada e devolve a URL pública (`/uploads/posts/<uuid>.<ext>`). */
export async function saveThumbnail(file: { buffer: Buffer; mimetype: string }): Promise<string> {
  const name = `${randomUUID()}.${EXT[file.mimetype] ?? 'bin'}`;
  const dir = join(uploadsDir(), 'posts');
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, name), file.buffer);
  return `${UPLOADS_URL_PREFIX}/posts/${name}`;
}
