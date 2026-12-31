// Checks a submitted password (and, for Alan, an email too) against this
// host's own environment variables instead of a string sitting in the page's
// code. Set these in your deploy host's dashboard — never commit them:
//   ADMIN_PASSWORD_HUNKY_DORY   -> full dashboard (Stripe + Airbnb + toggle), password only
//   ADMIN_PASSWORD_AIRBNB       -> Airbnb-only view, password only
//   ADMIN_EMAIL_ALAN            -> Alan's admin email
//   ADMIN_PASSWORD_ALAN         -> Alan's admin password — Alan signs in with
//                                  BOTH his email and this password, not the
//                                  password alone
// Each login's real check switches on independently, the moment its own
// variable(s) are set — Hunky-dory and Airbnb need their one variable each;
// Alan needs both of his together. Whichever of the three isn't configured
// yet keeps answering 501 for that attempt, so admin.html falls back to its
// own built-in demo check for exactly that login and nothing else breaks.
// This file was written for a Netlify Function, but the same handler shape
// works unchanged if this ever moves behind a different serverless host —
// only the deploy config around it would need to change, nothing in here.
exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const hunkyDory = process.env.ADMIN_PASSWORD_HUNKY_DORY;
  const airbnb = process.env.ADMIN_PASSWORD_AIRBNB;
  const alanEmail = (process.env.ADMIN_EMAIL_ALAN || '').trim().toLowerCase();
  const alanPassword = process.env.ADMIN_PASSWORD_ALAN;

  let email = '';
  let password = '';
  try {
    const body = JSON.parse(event.body || '{}');
    email = (body.email || '').trim().toLowerCase();
    password = (body.password || '').trim();
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'bad request' }) };
  }

  // An email means this is Alan's shape of login. Judge it only once BOTH
  // of his variables are set — otherwise fall back (501), never a hard 401,
  // so he isn't locked out just because Hunky-dory/Airbnb got configured
  // first.
  if (email) {
    if (!alanEmail || !alanPassword) {
      return { statusCode: 501, body: JSON.stringify({ error: 'not configured' }) };
    }
    if (email === alanEmail && password === alanPassword) {
      return { statusCode: 200, body: JSON.stringify({ name: 'Alan (admin)', role: 'admin' }) };
    }
    return { statusCode: 401, body: JSON.stringify({ error: 'no match' }) };
  }

  // No email: a Hunky-dory or Airbnb attempt (password only), each gated by
  // its own single variable.
  if (!hunkyDory || !airbnb) {
    return { statusCode: 501, body: JSON.stringify({ error: 'not configured' }) };
  }
  if (password === hunkyDory) {
    return { statusCode: 200, body: JSON.stringify({ name: 'Hunky-dory admin', role: 'admin' }) };
  }
  if (password === airbnb) {
    return { statusCode: 200, body: JSON.stringify({ name: 'Airbnb admin', role: 'viewer' }) };
  }
  return { statusCode: 401, body: JSON.stringify({ error: 'no match' }) };
};
