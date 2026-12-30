# DataGo Website

The website for DataGo Ltd, a UK data and AI consultancy and the company behind Bridgly.

Pages:

- Home: the hero message, the structure map, the five focus areas, how we deliver, products and contact
- One services page with five deep-linkable panels: `/services#practical-ai`, `#analytics`, `#governance`, `#data-platforms`, `#secure-delivery` (the old `/services/<slug>` addresses redirect permanently)
- AI readiness and training: `/ai-readiness`, with the training at `#training`; Home and the services page both lead to it
- Bridgly: `/bridgly` redirects permanently to bridgly.ai; every Bridgly link opens bridgly.ai in a new tab
- About
- Contact, with the enquiry form
- Privacy, Terms and the Accessibility statement

`/approach`, `/insights` and `/lab` were retired on 16 November 2026 and redirect to Home.

All copy lives in `src/lib/strings.ts`; components carry no English of their own. Layout pieces live in `src/components/`. Search metadata, canonical URLs, JSON-LD and sitemap routes live in `src/lib/metadata.ts`.

### Claims rules

Nothing on the site is invented. A fact the owner has not confirmed is left out. Bridgly is described only with the approved claims in `site.bridgly`.

### Look and feel

The "Cobalt Grid" tokens are at the top of `src/app/globals.css`, with light and dark themes. Type is Archivo, Public Sans and Source Code Pro, self-hosted through `next/font/google`. Diagram labels are HTML text at 13px or more; no text sits inside a scaled SVG. All motion stops under reduced motion.

Brand handoff files from `Datago Devkit.zip` live in `docs/brand/`. The record of the November 2026 refresh, with acceptance values, measurements and screenshots, is in `docs/refresh-2026-11-16/`.

## Contact form

The form posts to the route handler `src/app/api/contact/route.ts`, which sends one email through Resend with the enquirer as reply-to. Nothing is stored. Spam checks: a honeypot field, a minimum time to submit, Cloudflare Turnstile verified on the server, and a basic rate limit per IP address.

Set these variables in Vercel (names are in `.env.example`; never commit values):

```
RESEND_API_KEY
CONTACT_TO_EMAIL
CONTACT_FROM_EMAIL
TURNSTILE_SECRET_KEY
NEXT_PUBLIC_TURNSTILE_SITE_KEY
```

`CONTACT_TO_EMAIL` is the recipient; if it is unset the code falls back to dale.harrison@datago.uk. Until the other four are set, the form says plainly on sending that it is not yet connected and shows the email address. `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is read at build time, so redeploy after setting them.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Demonstrations

The `/demos` pages were taken down on 30 December 2026 at the owner's request, and their addresses now return "not found". The code is in the git history before that date. The review material in `buyer-pack/` and `output/pdf/` is kept as a record, and its links to `/demos` no longer work.

## Validation

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Production Notes

Statutory company details come from the public Companies House record and appear in one place: the footer legal line on every page.

- DataGo Ltd, registered in England and Wales, company number 14751587
- Registered office: 2 Old Bath Road, Newbury, Berkshire, England, RG14 1QL
- VAT registration number: GB 444 6881 64
- Contact: dale.harrison@datago.uk

The production domain should be `datago.uk`, with `www.datago.uk` redirected to the apex domain.

Search readiness:

- `robots.txt` allows normal search crawlers plus OpenAI's OAI-SearchBot, ChatGPT-User, and GPTBot, matching Bridgly's current crawler posture.
- `sitemap.xml` lists the canonical public routes.
- `llms.txt` summarises DataGo, its five areas of work and Bridgly.
- Root JSON-LD describes DataGo, datago.uk, and Bridgly with Bridgly product references pointing to `https://bridgly.ai`.

A `Content-Security-Policy` header is set in `next.config.ts`. The only third-party host it allows is `challenges.cloudflare.com`, for the contact form's security check.
