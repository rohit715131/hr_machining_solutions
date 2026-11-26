import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { requireAdmin } from '@/lib/auth';
import { PRIVATE_DIR, safeJoin, MIME } from '@/lib/upload';
import { cloudinaryEnabled, cloudinaryPrivateDownloadUrl } from '@/lib/cloudinary';

export async function GET(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { path: segments } = await params;

  // Drawings stored on Cloudinary ("cld:<public_id>"): send the admin to a
  // short-lived signed download link. The file itself is never public.
  if (segments[0]?.startsWith('cld:')) {
    const publicId = [segments[0].slice(4), ...segments.slice(1)].join('/');
    if (!cloudinaryEnabled() || !/^[\w./-]+$/.test(publicId)) return new Response('Not found', { status: 404 });
    return Response.redirect(cloudinaryPrivateDownloadUrl(publicId), 302);
  }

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
