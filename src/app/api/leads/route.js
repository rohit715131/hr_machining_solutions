import { connectDB } from '@/lib/db';
import { getModel } from '@/lib/models';
import { saveAttachment } from '@/lib/upload';

const field = (form, name, max = 300) => String(form.get(name) || '').trim().slice(0, max);

// The site's form sends "x-enquiry: fetch" and gets JSON back (to show toasts).
// Without JavaScript it is a normal form post and gets redirects.
const wantsJson = (request) => request.headers.get('x-enquiry') === 'fetch';

function done(request) {
  if (wantsJson(request)) return Response.json({ ok: true });
  return Response.redirect(new URL('/thank-you', request.url), 303);
}

function back(request, page, error) {
  if (wantsJson(request)) return Response.json({ ok: false, error }, { status: 400 });
  const target = new URL(page && page.startsWith('/') ? page : '/get-quote', request.url);
  if (error) {
    target.searchParams.set('error', error);
    target.hash = 'quote';
  }
  return Response.redirect(target, 303);
}

// Public enquiry / quote form. Works as a plain HTML form (no JavaScript needed).
export async function POST(request) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return back(request, '/get-quote', 'Please try again');
  }
  const page = field(form, 'page', 200);

  // Honeypot: bots fill hidden fields, humans don't.
  if (field(form, 'website')) return done(request);

  const name = field(form, 'name', 100);
  const phone = field(form, 'phone', 20);
  if (!name || !/^[+\d][\d\s-]{6,18}$/.test(phone)) {
    return back(request, page, 'Please enter your name and a valid phone number');
  }

  let attachment = null;
  try {
    attachment = await saveAttachment(form.get('attachment'));
  } catch (e) {
    return back(request, page, e.message);
  }

  await connectDB();
  await getModel('leads').create({
    name,
    phone,
    email: field(form, 'email', 120),
    company: field(form, 'company', 120),
    service: field(form, 'service', 150),
    message: field(form, 'message', 3000),
    page,
    attachment,
    leadStatus: 'new',
  });
  return done(request);
}
