// Upload limits. Vercel functions accept request bodies up to ~4.5 MB,
// so drawings sent through the website are capped lower there.
export const ATTACHMENT_MAX_MB = process.env.VERCEL ? 4 : 10;
export const IMAGE_MAX_MB = 8;
