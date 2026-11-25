'use client';

import { useEffect, useState } from 'react';

/** Shows the server-side validation message (passed back as ?error=) without making the page dynamic. */
export default function FormError() {
  const [error, setError] = useState('');
  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get('error');
    if (e) setError(e.slice(0, 200));
  }, []);
  if (!error) return null;
  return <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{error}</p>;
}
