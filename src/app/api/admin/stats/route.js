import { connectDB, plain } from '@/lib/db';
import { getModel } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const [products, published, services, posts, leads, newLeads, recentLeads] = await Promise.all([
    getModel('products').countDocuments(),
    getModel('products').countDocuments({ status: 'published' }),
    getModel('services').countDocuments(),
    getModel('posts').countDocuments(),
    getModel('leads').countDocuments(),
    getModel('leads').countDocuments({ leadStatus: 'new' }),
    getModel('leads').find().sort({ createdAt: -1 }).limit(6).lean(),
  ]);
  return Response.json({ products, published, services, posts, leads, newLeads, recentLeads: plain(recentLeads) });
}
