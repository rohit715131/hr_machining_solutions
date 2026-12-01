import { Suspense } from 'react';
import ResourceList from '@/components/admin/ResourceList';
import { resources } from '@/lib/resources';

export function generateStaticParams() {
  return Object.keys(resources).map((resource) => ({ resource }));
}

export default function ListPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-600">Loading…</p>}>
      <ResourceList />
    </Suspense>
  );
}
