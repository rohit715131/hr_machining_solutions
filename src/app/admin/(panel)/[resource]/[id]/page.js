import { Suspense } from 'react';
import ResourceForm from '@/components/admin/ResourceForm';

export default function EditPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
      <ResourceForm />
    </Suspense>
  );
}
