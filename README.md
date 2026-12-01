# The Cycle Intelligence website

The source of the public website of **Cycle Intelligence**, the cycle-charting app by
Dr Thomas Bouchard, built on Health Data Safe. It is served at
**https://cycleintelligence.github.io/website/**.

Five pages: a home page presenting the app, a privacy policy, terms of use, legal information
and a "page not found" page. You do **not** need to be a developer to change it: Claude Code,
running in a terminal on your computer, does the work while you describe what you want.

---

## First time: set up your computer

1. **Node.js** from [nodejs.org](https://nodejs.org). Take the version it offers you.
2. **Git** from [git-scm.com](https://git-scm.com/downloads). On a Mac it may already be there.
3. **Claude Code**, following the instructions at [claude.com/claude-code](https://claude.com/claude-code).

Then, in the Terminal, one line at a time:

```
git clone https://github.com/CycleIntelligence/website.git
cd website
npm install
```

## Every time: see the site on your own computer

```
npm run dev
```

Open the address it prints (http://localhost:4321/website/) in your browser. The page refreshes
by itself as the text changes. Press `Ctrl+C` in the Terminal to stop.

## Change the text

The pages are plain text files:

```
src/pages/index.md      the home page
src/pages/privacy.md    the privacy policy (draft)
src/pages/terms.md      the terms of use (draft)
src/pages/legal.md      legal information (draft)
src/pages/404.md        "page not found"
```

Edit them directly, or start Claude Code in this folder and say what you want, for example:

> *On the home page, add a sentence saying the app is also coming to Android.*

## Put a change live

Ask Claude to publish. It asks you to confirm twice, builds and checks the site
(`npm run build`, then `npm run check`), then merges your work into `main`, which publishes it
within a couple of minutes.

## Moving to its own domain

Change `SITE` and `BASE` in `site.config.mjs` (instructions are in that file), add
`public/CNAME`, and set the domain in the repository's Settings → Pages. Nothing in the pages
changes.

## Rules that are not negotiable

- **The privacy policy must stay true.** It says this website sets no cookies, runs no analytics
  and loads nothing from other companies; a check blocks any publish that would make that false.
  It also describes what the app does with data: when the app changes, the policy is re-checked.
- **No medical claims.** Cycle Intelligence is a charting tool, not a contraceptive, and it does
  not diagnose or treat anything.
- **Nothing about internal systems** (server names, internal repositories, test accounts).
- **Do not touch** `.github/`, `site.config.mjs` or `public/CNAME` without asking.

---

## Before publishing

The privacy policy, the terms of use and the legal information are **drafts**. Each shows the
banner "Draft — under review by Cycle Intelligence before publication", and every unknown is
written `[[in double brackets]]`. `npm run check` refuses a placeholder on a page without the
banner. To publish one of them: fill every placeholder, settle the questions below, then remove
`draft: true` from its first lines.

For **Dr Bouchard** and a **legal reviewer**.

### Placeholders to fill

| Placeholder | Where | Note |
|---|---|---|
| `[[legal entity name]]` | privacy, terms, legal | The non-profit being set up in Calgary, Alberta (directive D8); not formed yet. |
| `[[registered address]]` | privacy, terms, legal | |
| `[[contact e-mail]]` | privacy, terms, legal | Also the address for privacy requests; a separate privacy address is possible. |
| `[[effective date]]` | privacy, terms | |
| `[[governing law: …]]` | terms §10 | Proposed: the laws of Alberta and the federal laws of Canada applicable there. |
| `[[courts of competent jurisdiction]]` | terms §10 | |
| `[[minimum age]]` | privacy §10 | |
| `[[Form of the entity and registration number …]]` | legal | Once incorporated. |
| Inline review notes in `[[…]]` | privacy §1, §3, §4, §5, §8, §10; terms §7 | Each matches a question below; remove once answered. |

### Open questions

1. **Our role under privacy law.** Cycle Intelligence has no server and keeps no copy; HDS states
   it is the controller of the data in a person's account
   ([compliance.datasafe.dev/standing.html](https://compliance.datasafe.dev/standing.html)) and is
   "not an Art. 28 processor". Is Cycle Intelligence a controller at all, for what, and under
   which law? Which laws apply: PIPEDA, Alberta PIPA, Québec Law 25 for Québec users, GDPR and the
   Swiss nLPD for European users, US state consumer-health-data laws (such as Washington's My
   Health My Data Act)?
2. **Agreement with HDS.** HDS publishes no data processing agreement and says it is not a
   processor for this product. Is a services agreement between Cycle Intelligence and the Health
   Data Safe Foundation needed (roles, incident notification, continuity)? Plan decision 2.
3. **Legal basis** per law (privacy §5), and whether consent must be recorded in the app.
4. **Medical position.** The pages say "charting tool, not a contraceptive, not a diagnostic
   device". The app's Today screen still shows a fertility status and percentages; a disclaimer
   does not change what the app does. Decision 3 of the store study, with the regulatory adviser.
5. **Minors.** Minimum age, parental consent, and whether the app must ask for an age.
6. **Phone backups.** In the phone app the record is mirrored to native storage, which can go
   into the phone's iCloud or Google backups. Apple's guideline 5.1.3 says personal health
   information is not to be stored in iCloud. Exclude it from backups, or disclose it?
7. **Practitioner app fonts.** The practitioner app still loads its fonts from Google Fonts
   (the patient app bundles its own). Bundle them before publication, or the privacy policy must
   say so (privacy §4).
8. **Sign-in cookie.** The only cookie holds the HDS account address and access key on the app's
   own site. Confirm no consent banner is needed for this strictly necessary cookie in each
   jurisdiction.
9. **Practitioners.** Do practitioners need their own terms (professional obligations, records
   they keep, HIPAA or Alberta HIA where relevant)? Today terms §4 has one paragraph.
10. **Groups.** Sharing with a care group (several practitioners) is being built; confirm the
    wording of privacy §6 once it ships.
11. **Liability clause** (terms §7): enforceability of the exclusions and any cap under consumer
    law in Canada, the EU and the US.
12. **Incident notification** between Cycle Intelligence and HDS (privacy §8).
13. **"Free" and paid features.** The terms say the service is free; confirm (store study,
    decision 7).
14. **Account deletion for the stores.** Apple and Google require an in-app and a web path to
    delete the account; here it is the HDS account. Confirm the wording and add a deletion page if
    the stores ask for one.
15. **AI assistant.** It is switched off and not described. If it is ever switched on, it sends
    data to an AI provider: the privacy policy must change first.

### What was checked, and how

- The privacy claims were checked against the app's code on 1 December 2026 (app 0.24.0):
  storage on the device and its mirror in the phone app, the HDS sync and the working copy
  removed at sign-out, the sign-in cookie, no analytics or tracking code, the phone's own
  reminder notification, the passcode lock, the reference files loaded from HDS.
- What the policy says about HDS (Swiss foundation in Morges, hosting in Switzerland by default
  and in the US on AWS, encryption in transit and at rest, no certification of its own) comes from
  HDS's own pages, read the same day:
  [compliance.datasafe.dev](https://compliance.datasafe.dev/),
  [its standing page](https://compliance.datasafe.dev/standing.html),
  [HDS privacy policy](https://www.healthdatasafe.org/users/privacy/) (last updated 27 November 2026),
  [HDS terms](https://www.healthdatasafe.org/en/terms/) (last updated 10 October 2026).
  Re-read them before publication: they change.
