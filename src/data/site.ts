// Single typed source of truth for site-wide data.
// Change the values here and every page, header, footer and SEO tag updates.
export const site = {
  name: 'Hue Riverside Café',
  tagline: 'Slow coffee by the Perfume River',
  description:
    'A small riverside café in Hue, Vietnam, serving Hue salt coffee, egg coffee and fresh banh mi from 7 in the morning until 9 at night.',
  // Public site URL (used for OG images and RSS). Includes the base path.
  url: 'https://phanthequanghuy04-png.github.io/astro-hue-cafe-landing',
  origin: 'https://phanthequanghuy04-png.github.io',
  // Must match `base` in astro.config.mjs. Keep the leading slash, no trailing slash.
  base: '/astro-hue-cafe-landing',
  locale: 'en_US',
  language: 'en',
  address: '12 Le Loi Street, Hue, Thua Thien Hue, Vietnam',
  phone: '+84 234 123 4567',
  email: 'hello@hueriverside.cafe',
  hours: 'Open daily, 7:00 AM – 9:00 PM',
  rating: '4.9',
  reviewCount: 212,
  // Booking form: connect a free Formspree form and paste its ID here.
  // Until then the form shows a "call us instead" note instead of failing silently.
  formspreeId: 'YOUR_FORMSPREE_ID',
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
  },
} as const;

/**
 * Internal page link, e.g. href('/menu/') → '/astro-hue-cafe-landing/menu/'.
 * NOTE: `import.meta.env.BASE_URL` has NO trailing slash in Astro 7, so never
 * write `${BASE_URL}menu/` — it produces '/astro-hue-cafe-landingmenu/'.
 */
export function href(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${site.base}${clean}`;
}

/** Absolute canonical URL for a full pathname as seen by the browser (includes base). */
export function canonicalUrl(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${site.origin}${clean}`;
}

/** Absolute URL for a public/asset path (used for OG images). */
export function absoluteUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${site.url}${clean}`;
}
