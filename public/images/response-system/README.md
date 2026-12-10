# Response System image assets

Place the final approved images in this folder using these exact names. The component
will replace its labeled placeholders automatically; no code changes are required.

- `response-background.webp` — dark, cinematic command center or city monitoring environment; landscape, ideally 2400×1400 or larger.
- `step-01-citizen-report.webp`
- `step-02-operator-alert.webp`
- `step-03-report-verification.webp`
- `step-04-responder-assignment.webp`
- `step-05-responder-navigation.webp`
- `step-06-realtime-monitoring.webp`
- `step-07-incident-status.webp`
- `step-08-incident-records.webp`

To convert new PNG/JPEG artwork, run `npm run optimize:images`, then remove the
originals from `public/` after confirming their WebP replacements. Keep source
artwork outside `public/` if needed for future edits.

Use landscape process images at a consistent 16:10 ratio where possible. Images must
be reviewed for personal data before use. Until approved files are supplied, the page
shows neutral placeholders labeled as illustrative rather than fabricated product UI.
