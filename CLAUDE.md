# CLAUDE.md — the Cycle Intelligence website

The source of the public website of **Cycle Intelligence**, the cycle-charting app by
Dr Thomas Bouchard, built on Health Data Safe. Astro static site, Markdown pages, published to
GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

Today it is served as a GitHub project page at **https://cycleintelligence.github.io/website/**.

**Many people editing this repo are not developers.** Explain in plain language, never assume
git knowledge, and do the mechanical work for them. `README.md` is written for them; keep it so.

## At session start

1. `git pull` on `main`.
2. Make sure the person is on their own branch (`work/<their-name>`), created from an
   up-to-date `main`. **Never commit to `main` directly.**
3. Tell them what changed since they last worked, if anything.

## Publishing: confirm twice, always

A merge to `main` publishes to the live public website. So:

1. Show what will change, in plain terms, not as a diff.
2. Ask them to confirm. Then **ask a second time**, naming the live URL.
3. `npm run build && npm run check` locally first. If `check` fails, **stop**; do not push and
   do not work around it.
4. Merge their branch into `main`, push, and report the live URL when Actions is done.

## The address: `site.config.mjs`

`SITE` and `BASE` are the only two values to change when the address changes. The pages link
from the root (`/privacy`); the layout (`src/layouts/Base.astro`) prefixes `BASE` to those links
at build time and builds its own links from `import.meta.env.BASE_URL`. **Never hard-code
`/website/` in a page.**

Moving to a custom domain: set `SITE` to it and `BASE` to `'/'`, add `public/CNAME` with the bare
host, set the domain in the repo's Settings → Pages. `npm run check` refuses a CNAME that
disagrees with `SITE`.

## The guard: `npm run check`

`scripts/check-site.mjs` runs locally and in CI, after the build and before the upload:

- **Address**: `public/CNAME` agrees with `SITE` (and there is none on a github.io address).
- **Isolation**: no internal repo, host or tooling name reaches the public output.
- **Privacy claims**: the privacy policy says this website sets no cookies, runs no analytics,
  has no forms and loads nothing from third parties. The check enforces each against the real
  build. Plain `<a href>` links to other sites are allowed (they are not requests). **If you add
  something that trips it, do not add it, or change the policy first, truthfully.**
- **Links under the base**: every internal link and asset resolves in `dist/` under `BASE`.
- **Drafts**: a page that still holds a `[[placeholder]]` must have `draft: true` (banner).

If you change the script, prove it still fails when it should, not only that it passes.

## Content rules

- Pages: `src/pages/{index,privacy,terms,legal,404}.md`. Adding a page is a decision; ask.
- **Privacy, terms and legal are drafts** (`draft: true`): a banner says so, and unknowns are
  written `[[like this]]`. Every placeholder and open question is listed in `README.md` →
  "Before publishing". Remove `draft: true` only when Dr Bouchard and the legal reviewer have
  approved the text and no `[[…]]` remains.
- **The privacy policy describes the real apps.** Each claim was checked against the code of
  the app (storage on the device, native storage in the phone app, HDS sync, sign-in cookie,
  no analytics, phone-only reminder). When the app changes, re-check the policy.
- **No medical claims.** Cycle Intelligence is a charting tool, not a contraceptive, not a
  diagnostic or medical device. Never write that it predicts, prevents or diagnoses.
- **Method-agnostic** (Dr Bouchard's directive): do not present the app as belonging to one
  charting method, and name no method in a title.
- What Health Data Safe says about itself (hosting, encryption, certifications) is quoted as
  HDS's statement and linked to its source (https://compliance.datasafe.dev,
  https://www.healthdatasafe.org/users/privacy/), never stated as our own guarantee.
- No isolated em dash in composed text: use a semicolon, a colon or a comma.

## Brand

Dr Bouchard's identity, as in the app: dark green `#085041`, light `#F4F2EC`, **Fraunces** for
titles, **Montserrat** for text. Tokens in `src/styles/global.css`. The mark is the app's logo
(ring and dot): `public/logo.svg` bare, `public/favicon.svg` on its green tile.

Both fonts are **self-hosted** via `@fontsource`; a webfont fetched from Google would make the
privacy policy untrue. Do not swap them for a CDN link.

## Licensing

`LICENSE` is a plain "all rights reserved" notice. Do not add grant wording or a licence stamper.
