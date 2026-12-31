Stay-in-Berlin — Netlify Functions starter (v1.2 backend scaffold)
====================================================================

This is the backend piece that replaces the Claude-only `claude.use('db')`
calls in admin.html, so the dashboard keeps working once the site is hosted
on Netlify instead of inside Claude.

WHAT'S HERE
------------
netlify.toml                         tells Netlify where the functions live
netlify/functions/bookings.js        GET/POST bookings, stored in Netlify Blobs
                                      (Netlify's own storage — nothing extra to
                                      sign up for or pay for separately)
netlify/functions/stripe-webhook.js  catches Stripe's payment-confirmed event
                                      and writes a confirmed booking the same way

HOW TO WIRE IT IN
-------------------
1. Unzip this into the root of the Stay-in-Berlin folder from the v1.1 zip
   (the one with index.html, admin.html, css/, images/), so netlify.toml and
   netlify/ sit next to index.html.
2. Run `npm install @netlify/blobs stripe` in that folder once, before
   deploying (or let Netlify do it on deploy if a package.json is added —
   ask and this can be scaffolded too).
3. Deploy the folder to Netlify (drag-and-drop, Netlify CLI, or a connected
   GitHub repo — your call).
4. In admin.html, the only change needed is where it currently calls
   `claude.use('db')` and then `db.collection('bookings').get()` /
   `db.doc('bookings/'+id).set(...)`. Swap those for plain fetch calls:
     GET  /.netlify/functions/bookings
     POST /.netlify/functions/bookings   (JSON body: guest, apartment, dates,
                                           amount, source, note)
   This edit is small and happens to the file, not to this scaffold — say
   the word and it can be made directly once you're ready to deploy for real.
5. For Stripe: create the Payment Links or Checkout Sessions in the Stripe
   dashboard as already discussed, register a webhook pointing at
   /.netlify/functions/stripe-webhook for the checkout.session.completed
   event, and set STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET as environment
   variables in Netlify's own dashboard — never typed into a chat with
   Claude or anyone else.

WHAT'S NOT HERE YET
---------------------
- The admin.html edit itself (step 4 above) — small, but deliberately not
  made until you're actually pointing this at a real Netlify deploy, so
  admin.html keeps working here on Claude in the meantime.
- Anything for "Kasia uploads a file and we catch it" — that's a real,
  buildable pattern (an upload function that accepts her file and stores or
  processes it), but needs to know what file and what should happen with it
  first. Once that's clear this is a quick add, same shape as bookings.js.
- The iCal export that would actually block dates on Airbnb once a Stripe
  payment lands — noted as a comment in stripe-webhook.js, not yet built.

Nothing here touches your real Stripe keys, and nothing in it runs or costs
anything until it's actually deployed to Netlify.
