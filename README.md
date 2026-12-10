# SOS: COMMUNITY APP — Landing Page

Marketing landing page for **SOS: COMMUNITY APP**, a community safety and emergency
reporting platform. Next.js (App Router) + TypeScript + Tailwind CSS, static-first,
with a server endpoint for Book Demo email delivery.

Project rules live in [`CLAUDE.md`](./CLAUDE.md) and `.claude/skills/*/SKILL.md` — read
those before changing anything. This file is just the run book.

## Install

```bash
npm install
```

## Develop

```bash
npm run dev
# http://localhost:3000
```

## Typecheck & lint

```bash
npm run typecheck
npm run lint
```

## Production build

```bash
npm run build
npm run start   # serves the production build on :3000
```

## Book Demo email delivery

The Book Demo form posts to `/api/book-demo`, which sends all submitted fields
through Gmail SMTP using Nodemailer. The requester's email is the reply-to address.
No custom domain or Resend account is needed.

In `.env.local`, configure:

```env
GMAIL_USER=your-account@gmail.com
GMAIL_APP_PASSWORD=your-google-app-password
DEMO_EMAIL_TO=admin@hyperion.com
```

Enable 2-Step Verification for the sending Google account, then generate an
[app password](https://support.google.com/mail/answer/185833). Use that app password,
not your regular Google password. Emails are sent from `GMAIL_USER`; change
`DEMO_EMAIL_TO` to choose who receives them (defaults to `admin@hyperion.com`).
`RESEND_API_KEY` and `DEMO_EMAIL_FROM` are no longer used and can be removed.

Set the same variables in your hosting environment, then restart or redeploy.
Keep the credentials server-only. Without the sender credentials, the form reports
a sending error and keeps the entered details for retry. Your host must allow
outbound SMTP connections to `smtp.gmail.com` on port 465.

Run endpoint checks without sending real email:

```bash
node --experimental-strip-types --test scripts/test-book-demo.mjs
```

## Screenshots & brand images

Drop files, then run one command — see [`SCREENSHOTS-GUIDE.md`](./SCREENSHOTS-GUIDE.md)
and the `app-screenshot-showcase` skill for the full intake workflow.

```
assets/screenshots-raw/   ← original app screenshots (PNG/JPG, full-res, dummy data only)
assets/brand-raw/         ← logo, app icon, OG image
```

```bash
npm run optimize:screenshots
```

This reads `assets/screenshots-raw/*`, writes optimized WebP + AVIF into
`public/screenshots/`, and prints a manifest stub to paste into
`src/config/screenshots.ts`.

## Performance audit

```bash
npm run build && npm run start   # in one terminal
npm run audit:lighthouse         # in another, against the running production build
```

Procedure and budget: `performance-audit` skill. Results log: `docs/performance-checklist.md`.

## Deploy

### Production server

See [`docs/server-deployment.md`](./docs/server-deployment.md) for the
`sos.hyperion.com.ph` server, DNS, HTTPS, and Git update procedure.

### Vercel
1. Push the repo to GitHub/GitLab/Bitbucket.
2. Import the repo in Vercel — framework preset "Next.js" is auto-detected.
3. Set `NEXT_PUBLIC_SITE_URL` to the production URL in Vercel project env vars.
4. Set `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and `DEMO_EMAIL_TO` as described above, then deploy.

### Generic Node host
```bash
npm ci
npm run build
NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run start
```
Serve behind a reverse proxy (nginx/Caddy) on the port Next listens on (default 3000,
override with `PORT=xxxx npm run start`).

## Docs

- [`docs/content-map.md`](./docs/content-map.md) — section → source facts, draft status
- [`docs/assets-guide.md`](./docs/assets-guide.md) — screenshot/brand intake process
- [`docs/animation-spec.md`](./docs/animation-spec.md) — per-section motion spec
- [`docs/performance-checklist.md`](./docs/performance-checklist.md) — audit log

## Scope

This is an informational showcase for SOS: COMMUNITY APP — it introduces the app, how
it works, and its purpose. It is not an install funnel: there are no "Download App" /
App Store / Google Play buttons anywhere on the page. See `CLAUDE.md` ("Scope: showcase,
not install funnel") before adding anything that looks like an acquisition CTA.

## What's still a placeholder

Contact email, privacy/terms URLs, availability/coverage, and exact registration fields
are unconfirmed and render as drafts or honest "unavailable" states. See
`docs/content-map.md` for the full list and `src/content/site.ts` /
`src/content/registration.ts` to fill them in once known.
# S0S-LANDING-PAGE
