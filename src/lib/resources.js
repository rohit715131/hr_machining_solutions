// Shared content-type definitions. Used by the admin UI (forms, lists),
// the API (field whitelisting) and the Mongoose models. Plain JS only —
// this file is imported by client components.

export const STATUS_OPTIONS = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
];

export const LEAD_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
];

const seo = { name: 'seo', type: 'seo', label: 'SEO (Google)' };
const order = { name: 'order', type: 'number', label: 'Sort order', help: 'Lower number shows first' };
const status = { name: 'status', type: 'status', label: 'Status' };

export const resources = {
  products: {
    label: 'Products',
    singular: 'Product',
    titleField: 'name',
    imageField: 'images',
    publicPath: (d) => `/products/${d.slug}`,
    columns: ['category', 'featured', 'status'],
    fields: [
      { name: 'name', type: 'text', label: 'Product name', required: true },
      { name: 'slug', type: 'slug', from: 'name', label: 'URL slug' },
      { name: 'category', type: 'ref', ref: 'categories', label: 'Category' },
      { name: 'images', type: 'images', label: 'Product images', help: 'First image is the main image. Drag order with the arrows.' },
      { name: 'shortDescription', type: 'textarea', label: 'Short description', help: '1–2 lines shown on product cards.' },
      { name: 'description', type: 'markdown', label: 'Full description' },
      { name: 'specs', type: 'specs', label: 'Specifications', help: 'e.g. Material → SS 304, Tolerance → ±0.01 mm' },
      { name: 'featured', type: 'boolean', label: 'Show on homepage' },
      order,
      status,
      seo,
    ],
  },
  categories: {
    label: 'Categories',
    singular: 'Category',
    titleField: 'name',
    imageField: 'image',
    publicPath: (d) => `/category/${d.slug}`,
    columns: [],
    fields: [
      { name: 'name', type: 'text', label: 'Category name', required: true },
      { name: 'slug', type: 'slug', from: 'name', label: 'URL slug' },
      { name: 'image', type: 'image', label: 'Image' },
      { name: 'description', type: 'textarea', label: 'Description' },
      order,
      seo,
    ],
  },
  services: {
    label: 'Services',
    singular: 'Service',
    titleField: 'title',
    imageField: 'image',
    publicPath: (d) => `/services/${d.slug}`,
    columns: ['status'],
    fields: [
      { name: 'title', type: 'text', label: 'Service name', required: true },
      { name: 'slug', type: 'slug', from: 'title', label: 'URL slug', help: 'Tip: include the city, e.g. lathe-job-work-ghaziabad' },
      { name: 'image', type: 'image', label: 'Image' },
      { name: 'shortDescription', type: 'textarea', label: 'Short description' },
      { name: 'content', type: 'markdown', label: 'Page content' },
      { name: 'highlights', type: 'list', label: 'Key points', help: 'One point per line' },
      order,
      status,
      seo,
    ],
  },
  machines: {
    label: 'Machines',
    singular: 'Machine',
    titleField: 'name',
    imageField: 'image',
    columns: ['quantity', 'status'],
    fields: [
      { name: 'name', type: 'text', label: 'Machine name', required: true },
      { name: 'image', type: 'image', label: 'Photo' },
      { name: 'quantity', type: 'number', label: 'Quantity' },
      { name: 'description', type: 'textarea', label: 'Description' },
      { name: 'specs', type: 'specs', label: 'Capacity / specs', help: 'e.g. Max length → 1000 mm' },
      order,
      status,
    ],
  },
  industries: {
    label: 'Industries',
    singular: 'Industry',
    titleField: 'name',
    imageField: 'image',
    columns: [],
    fields: [
      { name: 'name', type: 'text', label: 'Industry', required: true },
      { name: 'image', type: 'image', label: 'Image' },
      { name: 'description', type: 'textarea', label: 'Description' },
      order,
    ],
  },
  posts: {
    label: 'Blog',
    singular: 'Blog post',
    titleField: 'title',
    imageField: 'coverImage',
    publicPath: (d) => `/blog/${d.slug}`,
    columns: ['publishedAt', 'status'],
    fields: [
      { name: 'title', type: 'text', label: 'Title', required: true },
      { name: 'slug', type: 'slug', from: 'title', label: 'URL slug' },
      { name: 'coverImage', type: 'image', label: 'Cover image' },
      { name: 'excerpt', type: 'textarea', label: 'Excerpt' },
      { name: 'content', type: 'markdown', label: 'Content' },
      { name: 'publishedAt', type: 'date', label: 'Publish date' },
      status,
      seo,
    ],
  },
  gallery: {
    label: 'Gallery',
    singular: 'Gallery item',
    titleField: 'title',
    imageField: 'image',
    columns: ['category'],
    fields: [
      { name: 'title', type: 'text', label: 'Title', required: true },
      { name: 'image', type: 'image', label: 'Image', required: true },
      { name: 'category', type: 'text', label: 'Category', help: 'Used for the filter buttons, e.g. Shafts, Bushes, Milled parts, Workshop. Keep the spelling the same.' },
      { name: 'caption', type: 'textarea', label: 'Caption' },
      order,
    ],
  },
  testimonials: {
    label: 'Testimonials',
    singular: 'Testimonial',
    titleField: 'name',
    columns: ['company', 'rating', 'status'],
    fields: [
      { name: 'name', type: 'text', label: 'Customer name', required: true },
      { name: 'company', type: 'text', label: 'Company' },
      { name: 'text', type: 'textarea', label: 'Review', required: true },
      { name: 'rating', type: 'number', label: 'Rating (1–5)' },
      order,
      status,
    ],
  },
  faqs: {
    label: 'FAQs',
    singular: 'FAQ',
    titleField: 'question',
    columns: [],
    fields: [
      { name: 'question', type: 'text', label: 'Question', required: true },
      { name: 'answer', type: 'textarea', label: 'Answer', required: true },
      order,
    ],
  },
  leads: {
    label: 'Enquiries',
    singular: 'Enquiry',
    titleField: 'name',
    noCreate: true,
    columns: ['phone', 'service', 'leadStatus', 'createdAt'],
    fields: [
      { name: 'name', type: 'text', label: 'Name', readOnly: true },
      { name: 'phone', type: 'text', label: 'Phone', readOnly: true },
      { name: 'email', type: 'text', label: 'Email', readOnly: true },
      { name: 'company', type: 'text', label: 'Company', readOnly: true },
      { name: 'service', type: 'text', label: 'Service / product', readOnly: true },
      { name: 'message', type: 'textarea', label: 'Message', readOnly: true },
      { name: 'attachment', type: 'file', label: 'Drawing / attachment', readOnly: true },
      { name: 'page', type: 'text', label: 'Sent from page', readOnly: true },
      { name: 'leadStatus', type: 'select', label: 'Status', options: LEAD_STATUS_OPTIONS },
      { name: 'notes', type: 'textarea', label: 'Internal notes' },
    ],
  },
};

export const settingsSections = [
  {
    title: 'Brand',
    fields: [
      { name: 'siteName', type: 'text', label: 'Business name' },
      { name: 'tagline', type: 'text', label: 'Tagline' },
      { name: 'logo', type: 'image', label: 'Logo override', help: 'Leave empty to use the built-in HR Machining Solutions logo. Upload only if the logo changes.' },
    ],
  },
  {
    title: 'Theme',
    fields: [
      { name: 'themeAccent', type: 'color', label: 'Accent colour', default: '#c9a23a', help: 'Buttons, links, highlights and the banner animation. Default is the logo gold.' },
      { name: 'themeDark', type: 'color', label: 'Dark colour', default: '#0e0f11', help: 'Header, footer and dark sections. Keep it very dark so white text stays readable.' },
      { name: 'themeBanner', type: 'color', label: 'Banner background colour', default: '', help: 'The big banner at the top of every page. Leave empty to use the dark colour. A slightly lighter shade makes the banner icons easier to see.' },
      { name: 'themeHeading', type: 'color', label: 'Heading colour', default: '#18181b', help: 'Headings (H1–H4) and dark text on white sections.' },
      { name: 'themeText', type: 'color', label: 'Paragraph text colour', default: '#52525b', help: 'Normal paragraph text on white sections.' },
      { name: 'themeButtonText', type: 'color', label: 'Button text colour', default: '', help: 'Text on accent-coloured buttons. Leave empty to pick black or white automatically.' },
    ],
  },
  {
    title: 'Contact',
    fields: [
      { name: 'phone', type: 'text', label: 'Phone' },
      { name: 'phone2', type: 'text', label: 'Secondary phone (optional)', help: 'Shown under the main number in the footer, Contact page and contact cards. Leave empty to hide.' },
      { name: 'whatsapp', type: 'text', label: 'WhatsApp number', help: 'With country code, digits only, e.g. 919654378704' },
      { name: 'email', type: 'text', label: 'Email' },
      { name: 'address', type: 'textarea', label: 'Address' },
      { name: 'city', type: 'text', label: 'City' },
      { name: 'state', type: 'text', label: 'State' },
      { name: 'pincode', type: 'text', label: 'Pincode' },
      { name: 'hours', type: 'text', label: 'Working hours' },
      { name: 'mapEmbedUrl', type: 'text', label: 'Google Maps embed URL', help: 'Google Maps → Share → Embed a map → copy the src="…" link' },
      { name: 'mapLink', type: 'text', label: 'Google Maps profile link' },
      { name: 'gstin', type: 'text', label: 'GSTIN' },
    ],
  },
  {
    title: 'Homepage',
    fields: [
      { name: '_hHero', type: 'heading', label: 'Banner' },
      { name: 'heroTitle', type: 'text', label: 'Hero heading (H1)' },
      { name: 'heroSubtitle', type: 'textarea', label: 'Hero sub-heading' },
      { name: 'heroImage', type: 'image', label: 'Hero background image', help: 'Optional. Shown faintly behind the animated banner (e.g. a workshop photo).' },
      { name: 'stats', type: 'specs', label: 'Highlight numbers', help: 'e.g. 500+ → Components delivered. Leave empty to hide.' },
      { name: 'serviceAreas', type: 'list', label: 'Areas served', help: 'One per line, e.g. Ghaziabad, Noida, Delhi NCR' },
      { name: '_hSections', type: 'heading', label: 'Section headings' },
      { name: 'homeServicesTitle', type: 'text', label: 'Services heading' },
      { name: 'homeServicesIntro', type: 'textarea', label: 'Services intro' },
      { name: 'homeProductsTitle', type: 'text', label: 'Products heading' },
      { name: 'homeMachinesTitle', type: 'text', label: 'Machines heading' },
      { name: 'homeIndustriesTitle', type: 'text', label: 'Industries heading' },
      { name: 'homeTestimonialsTitle', type: 'text', label: 'Testimonials heading' },
      { name: 'homeFaqTitle', type: 'text', label: 'FAQ heading' },
      { name: '_hProcess', type: 'heading', label: '“How a job works” section' },
      { name: 'processTitle', type: 'text', label: 'Heading' },
      { name: 'processIntro', type: 'textarea', label: 'Intro' },
      {
        name: 'processSteps',
        type: 'items',
        label: 'Steps',
        itemLabel: 'step',
        itemFields: [
          { name: 'title', label: 'Step title' },
          { name: 'text', label: 'Description', type: 'textarea' },
          { name: 'tag', label: 'Small tag' },
        ],
        help: 'Shown as a timeline. 4 steps look best.',
      },
      { name: 'processCta', type: 'text', label: 'Call-to-action line under the steps' },
      { name: '_hQuote', type: 'heading', label: 'Quote form section (bottom of homepage)' },
      { name: 'quoteTitle', type: 'text', label: 'Heading' },
      { name: 'quoteIntro', type: 'textarea', label: 'Intro' },
    ],
  },
  {
    title: 'About page',
    fields: [
      { name: 'aboutHeading', type: 'text', label: 'Page heading' },
      { name: 'aboutIntro', type: 'textarea', label: 'Intro under the heading' },
      { name: 'aboutImage', type: 'image', label: 'Main photo', help: 'Workshop, team or machines. Shown next to the story.' },
      { name: 'aboutStoryTitle', type: 'text', label: 'Story heading' },
      { name: 'aboutContent', type: 'markdown', label: 'Story', help: 'Who you are, how you started, what you do best.' },
      { name: 'aboutValuesTitle', type: 'text', label: 'Values heading' },
      {
        name: 'aboutValues',
        type: 'items',
        label: 'Values / how you work',
        itemLabel: 'value',
        itemFields: [
          { name: 'title', label: 'Title' },
          { name: 'text', label: 'Description', type: 'textarea' },
        ],
      },
      { name: 'aboutCtaTitle', type: 'text', label: 'Bottom call-to-action heading' },
      { name: 'aboutCtaText', type: 'textarea', label: 'Bottom call-to-action text' },
      { name: 'aboutShort', type: 'textarea', label: 'Short about', help: 'Used in the footer and the author box on blog posts.' },
    ],
  },
  {
    title: 'Other pages',
    fields: [
      { name: '_hIntros', type: 'heading', label: 'Page intros', help: 'The line under each page heading.' },
      { name: 'productsIntro', type: 'textarea', label: 'Products page' },
      { name: 'servicesIntro', type: 'textarea', label: 'Services page' },
      { name: 'capabilitiesIntro', type: 'textarea', label: 'Capabilities page' },
      { name: 'galleryIntro', type: 'textarea', label: 'Gallery page' },
      { name: 'blogIntro', type: 'textarea', label: 'Blog page' },
      { name: 'contactIntro', type: 'textarea', label: 'Contact page' },
      { name: 'getQuoteIntro', type: 'textarea', label: 'Get a Quote page' },
      { name: '_hCap', type: 'heading', label: 'Capabilities page' },
      { name: 'capExploreTitle', type: 'text', label: '“Explore by process” heading' },
      { name: 'capExploreIntro', type: 'text', label: '“Explore by process” intro' },
      { name: 'capMachinesTitle', type: 'text', label: 'Machines heading' },
      { name: 'capMachinesIntro', type: 'text', label: 'Machines intro' },
      { name: 'capMaterialsTitle', type: 'text', label: 'Materials heading' },
      { name: 'capMaterialsIntro', type: 'text', label: 'Materials intro' },
      { name: 'capIndustriesTitle', type: 'text', label: 'Industries heading' },
      { name: 'capCtaTitle', type: 'text', label: 'Bottom call-to-action heading' },
      { name: 'capCtaText', type: 'text', label: 'Bottom call-to-action text' },
      { name: '_hGallery', type: 'heading', label: 'Gallery page' },
      { name: 'galleryCtaTitle', type: 'text', label: 'Bottom call-to-action heading' },
      { name: 'galleryCtaText', type: 'text', label: 'Bottom call-to-action text' },
      { name: '_hContact', type: 'heading', label: 'Contact page' },
      { name: 'contactHeading', type: 'text', label: 'Page heading' },
      { name: 'contactFormTitle', type: 'text', label: 'Form heading' },
      { name: 'contactFormIntro', type: 'textarea', label: 'Form intro' },
      { name: 'contactStepsTitle', type: 'text', label: '“What happens next” heading' },
      {
        name: 'contactSteps',
        type: 'items',
        label: '“What happens next” steps',
        itemLabel: 'step',
        itemFields: [
          { name: 'title', label: 'Title' },
          { name: 'text', label: 'Short text', type: 'textarea' },
        ],
      },
      { name: '_hQuotePage', type: 'heading', label: 'Get a Quote page' },
      { name: 'quotePageHeading', type: 'text', label: 'Page heading' },
      {
        name: 'quotePoints',
        type: 'items',
        label: 'Trust points under the heading',
        itemLabel: 'point',
        itemFields: [{ name: 'title', label: 'Point' }],
      },
      { name: 'quoteFormTitle', type: 'text', label: 'Form heading' },
      { name: 'quoteFormIntro', type: 'textarea', label: 'Form intro' },
      { name: '_hPrivacy', type: 'heading', label: 'Privacy Policy page', help: 'Shown at /privacy-policy and linked in the footer and under every form.' },
      { name: 'privacyUpdated', type: 'text', label: 'Last updated (date shown on the page)' },
      {
        name: 'privacyContent',
        type: 'markdown',
        label: 'Policy text',
        help: 'You can write {{siteName}}, {{address}}, {{phone}} and {{email}}; they are filled in from the Contact settings. Have it checked by a lawyer before going live.',
      },
      { name: '_hShared', type: 'heading', label: 'Shared blocks', help: 'Used on product, service, category and capabilities pages.' },
      {
        name: 'orderSteps',
        type: 'items',
        label: '“How to order” steps',
        itemLabel: 'step',
        itemFields: [
          { name: 'title', label: 'Title' },
          { name: 'text', label: 'Short text' },
        ],
      },
      {
        name: 'quoteChecklist',
        type: 'items',
        label: '“What to send for a quote” checklist',
        itemLabel: 'point',
        itemFields: [
          { name: 'title', label: 'Title' },
          { name: 'text', label: 'Explanation', type: 'textarea' },
        ],
      },
      {
        name: 'materials',
        type: 'items',
        label: 'Materials we work with',
        itemLabel: 'material',
        itemFields: [
          { name: 'name', label: 'Material' },
          { name: 'note', label: 'Note (grades, forms)' },
        ],
      },
    ],
  },
  {
    title: 'Page SEO',
    fields: [
      {
        name: '_hPageSeo',
        type: 'heading',
        label: 'Google title & description for each page',
        help: 'Leave a box empty to keep the text shown in grey. Your business name is added after the title automatically. Homepage SEO is in the “SEO & social” tab; products, services, categories and blog posts have their own SEO box.',
      },
      { name: 'seoAbout', type: 'pageSeo', label: 'About Us', path: '/about', defaultTitle: 'About Us', defaultDescription: 'A machine shop in Ghaziabad doing lathe, milling and grinding job work for local manufacturers.' },
      { name: 'seoContact', type: 'pageSeo', label: 'Contact Us', path: '/contact', defaultTitle: 'Contact Us', defaultDescription: 'Contact HR Machining Solutions, Ghaziabad. Call or send your drawing for a quote.' },
      { name: 'seoQuote', type: 'pageSeo', label: 'Get a Quote', path: '/get-quote', defaultTitle: 'Get a Quote – Send Your Drawing', defaultDescription: 'Upload your drawing and get a quote for machining job work from HR Machining Solutions, Ghaziabad.' },
      { name: 'seoProducts', type: 'pageSeo', label: 'Products', path: '/products', withHeading: true, defaultHeading: 'Our Products', defaultTitle: 'Products – CNC & Machined Components', defaultDescription: 'Machined components, shafts, bushes and custom engineering parts manufactured in Ghaziabad.' },
      { name: 'seoServices', type: 'pageSeo', label: 'Services', path: '/services', withHeading: true, defaultHeading: 'Our Services', defaultTitle: 'Machining Services in Ghaziabad', defaultDescription: 'Lathe job work, milling job work, surface grinding and custom component manufacturing in Ghaziabad.' },
      { name: 'seoCapabilities', type: 'pageSeo', label: 'Capabilities', path: '/machines', withHeading: true, defaultHeading: 'Machines & Capabilities', defaultTitle: 'Machines & Capabilities', defaultDescription: 'In-house lathe, milling and grinding machines. See our machining capacity, materials and the industries we serve.' },
      { name: 'seoGallery', type: 'pageSeo', label: 'Gallery', path: '/gallery', withHeading: true, defaultHeading: 'Work Gallery', defaultTitle: 'Work Gallery', defaultDescription: 'Photos of machined components, job work and our workshop in Ghaziabad.' },
      { name: 'seoBlog', type: 'pageSeo', label: 'Blog', path: '/blog', withHeading: true, defaultHeading: 'Blog', defaultTitle: 'Blog – Machining Tips & Updates', defaultDescription: 'Machining guides, tips for getting a quick quote, and company updates.' },
      { name: 'seoPrivacy', type: 'pageSeo', label: 'Privacy Policy', path: '/privacy-policy', withHeading: true, defaultHeading: 'Privacy Policy', defaultTitle: 'Privacy Policy', defaultDescription: 'How we collect, use and protect the information you share through this website.' },
    ],
  },
  {
    title: 'SEO & social',
    fields: [
      { name: 'seoTitle', type: 'text', label: 'Default page title' },
      { name: 'seoDescription', type: 'textarea', label: 'Default meta description' },
      { name: 'ogImage', type: 'image', label: 'Social share image' },
      { name: 'googleVerification', type: 'text', label: 'Google Search Console verification code' },
      { name: 'facebook', type: 'text', label: 'Facebook URL' },
      { name: 'instagram', type: 'text', label: 'Instagram URL' },
      { name: 'linkedin', type: 'text', label: 'LinkedIn URL' },
      { name: 'youtube', type: 'text', label: 'YouTube URL' },
      { name: 'indiamart', type: 'text', label: 'IndiaMART URL' },
    ],
  },
];

export const settingsFields = settingsSections.flatMap((s) => s.fields);

export function getResource(key) {
  return Object.prototype.hasOwnProperty.call(resources, key) ? resources[key] : null;
}

export function slugify(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}
