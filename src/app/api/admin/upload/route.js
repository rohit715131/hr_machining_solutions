import { requireAdmin } from '@/lib/auth';
import { saveImage } from '@/lib/upload';

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;
  try {
    const form = await request.formData();
    const files = form.getAll('file');
    if (!files.length) return Response.json({ error: 'No file received' }, { status: 400 });
    const images = [];
    for (const file of files.slice(0, 20)) images.push(await saveImage(file));
    return Response.json({ images });
  } catch (e) {
    return Response.json({ error: e.message || 'Upload failed' }, { status: 400 });
  }
}
