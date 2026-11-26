// Default website text. Every value here can be changed in
// Admin → Settings; these are only used while a field is left empty.

export const PAGE_DEFAULTS = {
  // Home sections
  homeServicesTitle: 'What we do',
  homeServicesIntro: 'Turning, milling and grinding to your drawing. One piece or a full batch, same care either way.',
  homeProductsTitle: 'Some parts we make',
  processTitle: 'How a job works with us',
  processIntro: 'No long forms, no waiting for a sales team. You talk directly to the people running the machines.',
  processSteps: [
    { title: 'Send us the drawing', text: 'PDF, DXF, STEP or just a clear photo with sizes. WhatsApp is fine too.', tag: 'PDF · DXF · STEP · Photo' },
    { title: 'We call you with a price', text: 'We check material, quantity and tolerance, then tell you the rate and how many days it will take.', tag: 'Rate + delivery time' },
    { title: 'The job goes on the machine', text: 'Turning, milling or grinding, done here in our own shop. No middlemen.', tag: 'Lathe · Milling · Grinding' },
    { title: 'Checked, packed, sent', text: 'Sizes are checked before packing. We send it across Delhi NCR, or you can pick it up.', tag: 'Delhi NCR delivery' },
  ],
  processCta: 'Ready with a drawing? Step 1 takes a minute.',
  homeMachinesTitle: 'Machines in our shop',
  homeIndustriesTitle: 'Who we usually work for',
  homeTestimonialsTitle: 'What customers say',
  homeFaqTitle: 'Questions people usually ask',
  quoteTitle: 'Got a drawing? Send it over.',
  quoteIntro: "Fill this in, or just send the drawing on WhatsApp. We'll get back to you with a price.",

  // About page
  aboutHeading: 'About HR Machining Solutions',
  aboutIntro: 'A machine shop in Ghaziabad doing lathe, milling and grinding job work for local manufacturers.',
  aboutStoryTitle: 'Who we are',
  aboutValuesTitle: 'How we work',
  aboutValues: [
    { title: 'Work as per drawing', text: 'We stick to your drawing and ask when something is unclear, instead of guessing.' },
    { title: 'Clear pricing', text: 'You get the rate and the delivery time before the job starts. No surprises later.' },
    { title: 'Honest timelines', text: 'We give you a realistic date and tell you early if anything changes.' },
    { title: 'Talk to the shop directly', text: 'No sales layer. The people machining your part answer your call.' },
  ],
  aboutCtaTitle: 'Have a part in mind?',
  aboutCtaText: 'Send us the drawing or a photo of the sample. We will tell you the price and how long it will take.',

  // Other pages
  productsIntro: 'Precision machined components made to your drawing and specification.',
  servicesIntro: 'Machining job work and subcontracting for industries across Delhi NCR.',
  capabilitiesIntro: 'What we can make, on which machines, from which materials.',
  galleryIntro: 'Parts we have machined and a look inside our workshop.',
  blogIntro: 'Machining guides, project stories and company updates.',
  contactIntro: 'Call, WhatsApp or send your drawing using the form.',
  capExploreTitle: 'Explore by process',
  capExploreIntro: 'Pick a process to see what it covers.',
  capMachinesTitle: 'Machines in our shop',
  capMachinesIntro: 'Everything is machined in-house.',
  capMaterialsTitle: 'Materials we work with',
  capMaterialsIntro: "Not sure about your material? Send the drawing and we'll tell you.",
  capIndustriesTitle: 'Industries we serve',
  capCtaTitle: 'Have a part that needs machining?',
  capCtaText: "Send the drawing, we'll tell you which machine and how long.",
  galleryCtaTitle: 'Need a part like these?',
  galleryCtaText: "Send the drawing or a photo of your sample and we'll quote it.",
  contactHeading: 'Get in touch',
  contactFormTitle: 'Send us your enquiry',
  contactFormIntro: "Attach a drawing if you have one. We'll call you back with a price.",
  contactStepsTitle: 'What happens next',
  contactSteps: [
    { title: 'We read your enquiry', text: 'We check the drawing, material and quantity you sent.' },
    { title: 'We call you back', text: 'To clear any doubts about sizes, tolerance or finish.' },
    { title: 'You get a price', text: 'The rate and delivery time, before any work starts.' },
  ],
  getQuoteIntro: 'Tell us what you need and attach your drawing. We reply quickly on working days.',
  quotePageHeading: 'Get a price for your part',
  quotePoints: [
    { title: 'One piece or a full batch' },
    { title: 'Drawings stay confidential' },
    { title: 'Price + delivery time up front' },
  ],
  quoteFormTitle: 'Tell us about your job',
  quoteFormIntro: 'Fields marked * are required. Everything else helps us price it right the first time.',

  // Privacy policy. {{siteName}}, {{address}}, {{phone}}, {{email}} are filled in from Settings.
  privacyUpdated: '27 November 2026',
  privacyContent: `This Privacy Policy explains how **{{siteName}}** ("we", "us") collects and uses personal information when you visit this website or send us an enquiry.

## Information we collect

When you fill in a quote or contact form, we collect:

- your **name** and **phone / WhatsApp number**
- your **email** and **company name**, if you give them
- details of your requirement (service, material, quantity, message)
- any **drawing or file** you attach

We do not ask for payment details, ID documents or passwords through this website.

## How we use it

We use this information only to:

1. reply to your enquiry and send you a quotation,
2. discuss the job (drawings, sizes, delivery) with you, and
3. keep a record of enquiries and orders for our business.

We do not sell, rent or trade your personal information.

## Your drawings

Drawings and files you upload are treated as **confidential**. They are stored privately, can only be opened by our team through the admin panel, and are used only to quote or make your part.

## Where it is stored

Enquiries are stored in a secure cloud database, and attached files with a cloud file-storage provider. These providers process the data for us and do not use it for their own purposes. Access to our admin panel is protected by a password.

## How long we keep it

We keep enquiries for as long as needed to respond to you and for normal business records (for example, past quotations and orders). You can ask us to delete your enquiry at any time.

## Cookies

This website does **not** use advertising or tracking cookies. A login cookie is used only for our staff when they sign in to the admin panel. If a Google Map is shown on the site, Google may set its own cookies when the map loads.

## Links to other services

Buttons such as **WhatsApp** or **Google Maps** open those services. Their own privacy policies apply when you use them.

## Your rights

You can ask us to see, correct or delete the personal information we hold about you, in line with India's Digital Personal Data Protection Act, 2023. To do this, or if you have a complaint, contact us using the details below.

## Contact

{{siteName}}
{{address}}
Phone: {{phone}}
{{email}}

## Changes to this policy

We may update this policy from time to time. The date at the top of this page shows when it was last changed.`,

  // Shared blocks (product, service, category and capabilities pages)
  orderSteps: [
    { title: 'Send drawing', text: 'Form, WhatsApp or email' },
    { title: 'Get the price', text: 'Rate + delivery days' },
    { title: 'We machine it', text: 'In our own shop' },
    { title: 'Checked & sent', text: 'Or pick it up' },
  ],
  quoteChecklist: [
    { title: 'Drawing or photo', text: 'PDF, DXF, DWG, STEP, or a clear photo of the sample with sizes.' },
    { title: 'Material', text: 'Grade if you know it (e.g. SS 304, EN8). Not sure? We can suggest.' },
    { title: 'Quantity', text: 'One prototype, a small batch, or regular monthly supply.' },
    { title: 'Tolerance & finish', text: 'Only if critical, e.g. ±0.02 mm on a bore or a ground face.' },
  ],
  materials: [
    { name: 'Mild steel', note: 'MS, EN-series' },
    { name: 'Stainless steel', note: 'SS 304 / 316' },
    { name: 'Aluminium', note: 'Plates & rods' },
    { name: 'Brass', note: 'Fittings, inserts' },
    { name: 'Alloy steel', note: 'EN8, EN24' },
    { name: 'Others', note: 'Ask us' },
  ],
};

export const DEFAULT_SETTINGS = {
  siteName: 'HR Machining Solutions',
  tagline: 'Precision Machining Job Work in Ghaziabad',
  phone: '+91 96543 78704',
  whatsapp: '919654378704',
  email: '',
  address: 'C-174, Bulandshahr Bypass Rd, Laxmi Vihar Colony, Block F, Bulandshahr Road Industrial Area',
  city: 'Ghaziabad',
  state: 'Uttar Pradesh',
  pincode: '201009',
  hours: 'Mon–Sat · 9:00 AM – 9:00 PM',
  heroTitle: 'Lathe & milling job work in Ghaziabad',
  heroSubtitle:
    "We're a machine shop on Bulandshahr Road, Ghaziabad. Send us a drawing or a sample part and we'll tell you the price and how long it will take.",
  stats: [],
  serviceAreas: ['Ghaziabad', 'Noida', 'Sahibabad', 'Delhi NCR'],
  aboutShort:
    'HR Machining Solutions provides machining job work, subcontracting and custom engineering component manufacturing in Ghaziabad, Uttar Pradesh.',
  seoTitle: 'HR Machining Solutions | Machining Job Work in Ghaziabad',
  seoDescription:
    'Lathe machine job work, milling job work, surface grinding and custom component manufacturing in Ghaziabad. Send your drawing for a quick quote.',
  ...PAGE_DEFAULTS,
};
