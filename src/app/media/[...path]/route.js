import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { PUBLIC_DIR, safeJoin, MIME } from '@/lib/upload';

// Serves optimised images uploaded from the admin panel.
// File names are unique, so they can be cached forever.
export async function GET(_request, { params }) {
  const { path: segments } = await params;
  const file = safeJoin(PUBLIC_DIR, segments);
  const ext = file ? path.extname(file).toLowerCase() : '';
  if (!file || !MIME[ext] || ext === '.pdf') return new Response('Not found', { status: 404 });
  try {
    const data = await readFile(file);
    return new Response(data, {
      headers: {
        'Content-Type': MIME[ext],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
