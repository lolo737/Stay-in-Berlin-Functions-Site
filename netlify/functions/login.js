// Checks a submitted password (and, for Alan, an email too) against this
// host's own environment variables instead of a string sitting in the page's
// code. Set these in your deploy host's dashboard — never commit them:
//   ADMIN_PASSWORD_HUNKY_DORY   -> full dashboard (Stripe + Airbnb + toggle), password only
//   ADMIN_PASSWORD_AIRBNB       -> Airbnb-only view, password only
//   ADMIN_EMAIL_ALAN            -> Alan's admin email
//   ADMIN_PASSWORD_ALAN         -> Alan's admin password — Alan signs in with
//                                  BOTH his email and this password, not the
//                                  password alone
// Until the first two are set, this function always answers 501 so
// admin.html falls back to its own built-in check and nothing breaks. Note:
// this file was written for a Netlify Function, but the same handler shape
// works unchanged if this ever moves behind a different serverless host —
// only the deploy config around it would need to change, nothing in here.
exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const hunkyDory = process.env.ADMIN_PASSWORD_HUNKY_DORY;
  const airbnb = process.env.ADMIN_PASSWORD_AIRBNB;
  if (!hunkyDory || !airbnb) {
    return { statusCode: 501, body: JSON.stringify({ error: 'not configured' }) };
  }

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

  if (password === hunkyDory) {
    return { statusCode: 200, body: JSON.stringify({ name: 'Hunky-dory admin', role: 'admin' }) };
  }
  if (password === airbnb) {
    return { statusCode: 200, body: JSON.stringify({ name: 'Airbnb admin', role: 'viewer' }) };
  }
  if (alanEmail && alanPassword && email === alanEmail && password === alanPassword) {
    return { statusCode: 200, body: JSON.stringify({ name: 'Alan (admin)', role: 'admin' }) };
  }
  return { statusCode: 401, body: JSON.stringify({ error: 'no match' }) };
};
