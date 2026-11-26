import FormError from './FormError';
import { ATTACHMENT_MAX_MB } from '@/lib/limits';

const input =
  'w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-gold focus:ring-2 focus:ring-gold/25';

/**
 * Plain HTML form → POST /api/leads. Works without JavaScript, so it adds
 * nothing to the page weight.
 */
export default function QuoteForm({ services = [], page = '/get-quote', defaultService = '', dark = false }) {
  const label = `mb-1 block text-sm font-medium ${dark ? 'text-zinc-200' : 'text-zinc-800'}`;
  return (
    <form id="quote" action="/api/leads" method="post" encType="multipart/form-data" className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="page" value={page} />
      <div className="hidden" aria-hidden="true">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <FormError />
      <div>
        <label className={label} htmlFor={`name-${page}`}>
          Your name *
        </label>
        <input id={`name-${page}`} name="name" required maxLength={100} autoComplete="name" className={input} />
      </div>
      <div>
        <label className={label} htmlFor={`phone-${page}`}>
          Phone / WhatsApp *
        </label>
        <input id={`phone-${page}`} name="phone" type="tel" required pattern="[+0-9][0-9 \-]{6,18}" autoComplete="tel" className={input} />
      </div>
      <div>
        <label className={label} htmlFor={`company-${page}`}>
          Company
        </label>
        <input id={`company-${page}`} name="company" maxLength={120} autoComplete="organization" className={input} />
      </div>
      <div>
        <label className={label} htmlFor={`email-${page}`}>
          Email
        </label>
        <input id={`email-${page}`} name="email" type="email" maxLength={120} autoComplete="email" className={input} />
      </div>
      <div className="sm:col-span-2">
        <label className={label} htmlFor={`service-${page}`}>
          What do you need?
        </label>
        {defaultService ? (
          <input id={`service-${page}`} name="service" defaultValue={defaultService} className={input} />
        ) : (
          <select id={`service-${page}`} name="service" className={input} defaultValue="">
            <option value="">Select a service</option>
            {services.map((s) => (
              <option key={s._id} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value="Other">Other / not sure</option>
          </select>
        )}
      </div>
      <div className="sm:col-span-2">
        <label className={label} htmlFor={`message-${page}`}>
          Details (material, quantity, tolerance)
        </label>
        <textarea id={`message-${page}`} name="message" rows={4} maxLength={3000} className={input} />
      </div>
      <div className="sm:col-span-2">
        <label className={label} htmlFor={`file-${page}`}>
          Upload drawing (optional)
        </label>
        <input
          id={`file-${page}`}
          name="attachment"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp,.dxf,.dwg,.step,.stp,.igs,.iges,.zip"
          className={`block w-full text-sm ${dark ? 'text-zinc-300' : 'text-zinc-600'} file:mr-3 file:rounded-md file:border-0 file:bg-zinc-200 file:px-3 file:py-2 file:text-sm file:font-medium file:text-zinc-900`}
        />
        <p className={`mt-1 text-xs ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>PDF, image, DXF, DWG, STEP or ZIP · max {ATTACHMENT_MAX_MB} MB</p>
      </div>
      <div className="sm:col-span-2">
        <button className="w-full rounded-md bg-gold px-6 py-3 font-semibold text-on-gold transition hover:bg-gold-light sm:w-auto">Send enquiry →</button>
        <p className={`mt-3 text-xs ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>
          We use your details only to reply to this enquiry. See our{' '}
          <a href="/privacy-policy" className={`underline ${dark ? 'hover:text-white' : 'hover:text-zinc-800'}`}>
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </form>
  );
}
