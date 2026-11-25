import { Suspense } from 'react';
import AdminShell from '@/components/admin/AdminShell';

// The admin panel is fully client-rendered (it reads the URL and calls the API),
// so it streams in after a tiny static shell.
export default function PanelLayout({ children }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-100" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
