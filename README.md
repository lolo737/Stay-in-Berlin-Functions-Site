# Stay-in-Berlin — holiday apartments

Private pitch build: a direct-booking site for ten Berlin holiday flats
(four shown), aimed at the real owners (Alan & Kasia, "StayBearlin") —
demonstrating a direct-booking model that skips Airbnb's commission.

**Not the live StayBearlin site.** Internal concept, not shown publicly.

## What's here
- `index.html` — the public site: apartments, neighbourhoods, an owner
  quote (draft — not yet confirmed as something they actually said),
  and a real enquiry form (Netlify Forms).
- `checkout.html` — a clearly-labelled **demo** checkout (nothing is
  charged, stored or sent anywhere). Real Stripe checkout is planned.
- `admin.html` — password-gated host dashboard, two roles:
  - **Hunky-dory admin** — full view: all bookings, Stripe/Airbnb totals,
    add-booking form, the Berlin/Bearlin hero toggle.
  - **Airbnb admin** — Airbnb bookings and totals only.
  The password check tries `login.js` (below) first; until its two
  environment variables are set it falls back to a plain string in the
  page's own code — fine for a private pitch, not real security.
- `netlify/functions/` + `netlify.toml` — Netlify Functions backend
  scaffold:
  - `login.js` — checks the submitted password against two Netlify
    environment variables (`ADMIN_PASSWORD_HUNKY_DORY`,
    `ADMIN_PASSWORD_AIRBNB`) instead of a string in the page's code.
    Set these in Netlify's dashboard (Site settings -> Environment
    variables) — never commit them. Until both are set, this answers
    501 and `admin.html` quietly falls back to its built-in check.
  - `bookings.js` — Netlify Blobs-backed bookings API, meant to
    replace `admin.html`'s Claude-only storage.
  - `stripe-webhook.js` — inert stub until `STRIPE_SECRET_KEY` /
    `STRIPE_WEBHOOK_SECRET` are set, same way.

### Email
The enquiry form (`index.html`) posts via Netlify Forms; where it
notifies is set in Netlify's dashboard (Site settings -> Forms ->
Notifications), not in code. If/when a custom domain and mailboxes
exist for this (e.g. `alan@…` and `kasia@…`, with a catch-all
forwarding anything else to both), point the notification there —
nothing here assumes a domain yet, since none is registered.

## Deploying
Drag-and-drop this repo's contents onto Netlify, or connect this repo
directly for git-based deploys. `netlify.toml` points `publish` at the
repo root and wires up `/api/bookings` and `/api/stripe-webhook`.

Any other static host (GitHub Pages, etc.) serves `index.html` and
`checkout.html` fine, but the enquiry form, the live bookings table and
Stripe need Netlify specifically.

## Still open
- Real Airbnb listing IDs for GG/G4/WI/S2, to replace the current
  "Full listing" links (which point at the real staybearlin.com pages
  as a safe interim step).
- The owner quote on the homepage — confirm wording or remove.
- Impressum / privacy policy / font-loading consent for a real German
  business — not drafted here.
