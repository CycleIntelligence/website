// Where the site is served. The only two values to change when the address changes.
//
// Today: a GitHub "project page", https://cycleintelligence.github.io/website/
//   SITE = 'https://cycleintelligence.github.io', BASE = '/website'
//
// Later, on a custom domain (for example https://www.cycleintelligence.org):
//   SITE = 'https://www.cycleintelligence.org', BASE = '/'
//   and add public/CNAME holding the bare host (www.cycleintelligence.org).
//   `npm run check` refuses a CNAME that does not match SITE, and a CNAME on a github.io site.
//
// Every internal link is written from the root ("/privacy") in the pages: the build
// prefixes BASE itself, so the pages never change when the address does.

export const SITE = 'https://cycleintelligence.github.io';
export const BASE = '/website';
