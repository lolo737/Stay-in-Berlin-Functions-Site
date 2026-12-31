Stay-in-Berlin — private pitch preview, v1.2
=============================================

WHAT THIS IS
Static export of the pitch site. Not the real StayBearlin site — a rebuild to
show Alan and Kasia a direct-booking model before anything goes live.

HOW TO USE IT
Unzip and upload the whole folder to whatever host you're already using
(any static host — Netlify, GitHub Pages, etc). index.html, checkout.html
and admin.html all work out of the box, no build step, no setup needed.

WHAT WORKS WHERE
- index.html, checkout.html, admin.html's password gate — work anywhere.
- The enquiry form ("Send an enquiry") quietly falls back to opening an
  email instead of submitting, unless this ends up on Netlify specifically
  (it's built for Netlify Forms, but needs nothing from this zip to do that).
- The bookings table, Berlin/Bearlin toggle and Alan's weekly availability
  calendar only work inside Claude right now (they need Claude's own shared
  storage) — that's a separate, ongoing piece, not part of this zip.

THREE LOGINS FOR admin.html
  Hunky-dory admin — password only — full view incl. Stripe takings,
                     add-booking form, toggle, and the weekly calendar
  Alan (admin)     — email + password (not password alone) — same full
                     view as Hunky-dory admin
  Airbnb admin     — password only — Airbnb bookings and totals only

MAKING THE ADMIN LOGIN REAL (do this before anyone else gets the link)
Right now admin.html only recognises demo passwords sitting in its own
code (safe — they're fake, not real secrets). The page is already built to
check a real, private password first and only fall back to the demo ones
if that check isn't available — nothing breaks either way. To switch on
the real check once this is deployed on Netlify:
  1. Netlify dashboard -> this site -> Site configuration -> Environment
     variables -> Add a variable, once for each of these four:
       ADMIN_PASSWORD_HUNKY_DORY   (a new password — pick anything strong)
       ADMIN_PASSWORD_AIRBNB       (a new password for Kasia)
       ADMIN_EMAIL_ALAN            (the email Alan will sign in with)
       ADMIN_PASSWORD_ALAN         (a new password for Alan)
  2. Trigger a redeploy (Netlify does this on its own after you save
     variables, or use "Trigger deploy" if it doesn't).
  3. Done — admin.html automatically starts checking these instead of the
     demo values, with no code or file changes needed.
Each login switches over independently the moment its own variable(s) are
set — Hunky-dory and Airbnb need their one variable each; Alan needs both
of his set together. You don't have to do all four at once: set whichever
you have today, and whichever login's variable(s) aren't set yet keeps
using its demo password in the meantime, so nobody gets locked out partway
through. Do NOT reuse any password that has ever sat in this repo's code or
git history before today — treat those as burned and pick new ones here.

NOT YET REAL
- "Book direct" opens a clearly-labelled DEMO checkout (checkout.html) —
  nothing is charged or stored. Real Stripe checkout is planned.
- "Full listing" buttons link to the real staybearlin.com pages for each
  apartment (not Airbnb directly) until real Airbnb listing IDs are
  confirmed with Alan and Kasia.

FULL-SITE REPLACE VIA FTP (backup/manual route)
If wherever StayBearlin is currently hosted uses ordinary FTP/SFTP (common
on shared hosting/cPanel — not Netlify), this folder can replace the whole
live site in one go:
  1. Connect with any FTP client (FileZilla, Cyberduck, or the one the
     current host provides) using the real site's FTP credentials.
  2. Download a full copy of what's currently live first, zipped somewhere
     safe, before touching anything — this is the undo button.
  3. Delete (or move aside) everything in the web root, then upload every
     file and folder from this zip into that same web root, so index.html
     sits at the top level exactly as it does here.
  4. Load the live domain in a private/incognito window to confirm it's
     serving the new site before telling anyone.
This is the "replace everything" option — the drag-and-drop upload to
Netlify (or any modern static host's dashboard) does the same thing with
less room for error, so prefer that route if it's available. Nobody's FTP
password should ever be typed into a chat with Claude or anyone else —
this step is done by hand, in the FTP client itself.
