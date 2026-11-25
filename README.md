# HR Machining Solutions — Website + CMS

SEO-friendly business website for HR Machining Solutions (Ghaziabad), with an admin panel to manage everything on it.

**Stack:** Next.js 16 (App Router, Cache Components) · MongoDB (Mongoose) · Tailwind CSS v4 · Sharp (image optimisation)

---

## 1. Run locally

```bash
npm install
npm run seed     # adds starter services, categories, sample products, FAQs (only if empty)
npm run dev      # http://localhost:3000
```

Production mode:

```bash
npm run build
npm start
```

> MongoDB must be reachable when you run `npm run build`, because pages are pre-rendered from the database.

### Environment (`.env.local`)

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | Long random string (32+ chars) used to sign admin sessions |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | The first admin account. It is created automatically on the first login. |
| `SITE_URL` | Live domain, e.g. `https://www.hrmachining.in`. Used for canonical URLs, sitemap and schema. |
| `UPLOAD_DIR` | Folder for uploaded images and drawings (default `uploads`) |

See `.env.example`. After the first login, change the password from **Admin → Settings**.

---

## 2. Admin panel — `/admin`

| Section | What it does |
| --- | --- |
| **Dashboard** | New enquiries, product counts, quick actions |
| **Enquiries** | Every quote-form submission, with the uploaded drawing. Set a status (New → Contacted → Quoted → Won/Lost) and add notes. |
| **Products** | Add product → upload images (drag & drop, multiple, auto-compressed to WebP) → short + full description (editor with headings, bold, lists, tables, preview) → specifications → category → **Publish**. |
| **Categories** | Product groups (each gets its own page `/category/<slug>`) |
| **Services** | Service pages (`/services/<slug>`) — the most important pages for Google ranking |
| **Machines / Industries** | Capabilities page |
| **Gallery** | Work photos |
| **Blog** | Articles (`/blog/<slug>`) |
| **Testimonials / FAQs** | Shown on the homepage (FAQs also output FAQ schema) |
| **Settings** | Logo, phone, WhatsApp, address, hours, Google Maps embed, homepage hero text/image, About page, default SEO, social links, admin password |

**Publish flow:** *Save draft* keeps an item hidden. *Publish* makes it live. Every save refreshes the website cache, so the change shows on the next page load. Each item also has its own **SEO** box (meta title, meta description) with a Google preview.

**Upload the company logo:** Admin → Settings → Brand → Logo.

---

## 3. SEO built in

- Server-rendered, pre-generated pages, with only ~1 tiny client script on public pages (no web fonts, no UI libraries)
- Images resized to 1600px + 600px thumbnails in WebP, lazy-loaded with `srcset`
- Per-page `<title>`, meta description, canonical URL and Open Graph
- JSON-LD: `LocalBusiness`, `Product`, `Service`, `BlogPosting`, `BreadcrumbList`, `FAQPage`
- Auto `sitemap.xml` (updates when content is published) and `robots.txt`
- Clean URLs with editable slugs, e.g. `/services/lathe-machine-job-work-ghaziabad`
- Not-found pages are marked `noindex`; the admin panel is `noindex` and blocked in robots.txt

**After going live:** add the site to Google Search Console (paste the verification code in Settings → SEO), submit `https://your-domain/sitemap.xml`, and add the website link to the Google Business Profile.

---

## 4. Deployment notes

- **VPS / Hostinger / any Node host (recommended):** `npm run build && npm start` behind Nginx, with PM2 to keep it running. Uploaded files are stored in `UPLOAD_DIR`, so keep that folder on persistent disk and back it up together with MongoDB.
- **Vercel / serverless:** the filesystem there is not persistent, so uploads would be lost. Use a VPS, or switch `src/lib/upload.js` to object storage (Cloudinary / S3) first.
- Use MongoDB Atlas (free tier is fine) for production and set `SITE_URL` to the real domain before building.

---

## 5. Project structure

```
src/
  app/(site)/        public website pages
  app/admin/         admin panel (login + panel)
  app/api/admin/     admin JSON API (protected)
  app/api/leads/     public quote form endpoint
  app/media/         serves uploaded images (cached 1 year)
  components/site/   public UI (server components)
  components/admin/  admin UI (client components)
  lib/resources.js   ← content types & fields (add a field here and it appears in admin + DB)
  lib/data.js        cached public queries
  lib/models.js      Mongoose models generated from resources.js
  proxy.js           protects /admin and /api/admin
scripts/seed.mjs     starter content
```

To add a new field (for example "Price" on products), add it to `resources.products.fields` in `src/lib/resources.js`. It then appears in the admin form and is saved to MongoDB automatically. After that, display it in the page component.
