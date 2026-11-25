import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { requireAdmin } from '@/lib/auth';
import { PRIVATE_DIR, safeJoin, MIME } from '@/lib/upload';

export async function GET(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { path: segments } = await params;
  const file = safeJoin(PRIVATE_DIR, segments);
  if (!file) return new Response('Not found', { status: 404 });
  try {
    const data = await readFile(file);
    const ext = path.extname(file).toLowerCase();
    return new Response(data, {
      headers: {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Content-Disposition': `${MIME[ext] ? 'inline' : 'attachment'}; filename="${path.basename(file)}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
