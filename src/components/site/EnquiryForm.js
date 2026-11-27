'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from '@/components/Toaster';
import { ATTACHMENT_MAX_MB } from '@/lib/limits';

/**
 * Enquiry <form> with toasts. Without JavaScript it still posts normally to
 * /api/leads (server redirects to /thank-you or back with ?error=).
 */
export default function EnquiryForm({ children, className }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const warned = useRef(false);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = new FormData(form);

    const file = data.get('attachment');
    if (file && file.size > ATTACHMENT_MAX_MB * 1024 * 1024) {
      toast.warning(`The drawing is ${(file.size / 1024 / 1024).toFixed(1)} MB. Please attach a file under ${ATTACHMENT_MAX_MB} MB, or send it on WhatsApp.`);
      return;
    }

    setBusy(true);
    form.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { 'x-enquiry': 'fetch' } });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) {
        toast.error(out.error || 'Could not send your enquiry. Please try again, or call / WhatsApp us.');
        return;
      }
      form.reset();
      toast.success('Enquiry sent! We will contact you shortly.');
      router.push('/thank-you');
    } catch {
      toast.error('No internet connection? Your enquiry was not sent. Please try again.');
    } finally {
      setBusy(false);
      form.removeAttribute('aria-busy');
    }
  }

  // Browser validation failed (required field empty, bad phone…): one warning per attempt.
  function invalid() {
    if (warned.current) return;
    warned.current = true;
    toast.warning('Please fill in the highlighted fields.');
    setTimeout(() => (warned.current = false), 800);
  }

  return (
    <form
      id="quote"
      action="/api/leads"
      method="post"
      encType="multipart/form-data"
      className={`${className} [&[aria-busy]_button]:pointer-events-none [&[aria-busy]_button]:opacity-60`}
      onSubmit={submit}
      onInvalidCapture={invalid}
    >
      {children}
    </form>
  );
}
