import { Suspense } from 'react';
import ResourceForm from '@/components/admin/ResourceForm';
import { resources } from '@/lib/resources';

export function generateStaticParams() {
  return Object.keys(resources).map((resource) => ({ resource }));
}

export default function NewPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-600">Loading…</p>}>
      <ResourceForm />
    </Suspense>
  );
}
