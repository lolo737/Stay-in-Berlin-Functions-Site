// Checks a submitted password against Netlify environment variables instead
// of a string sitting in the page's own code. Set these two in Netlify's
// dashboard (Site settings -> Environment variables) — never commit them:
//   ADMIN_PASSWORD_HUNKY_DORY   -> full dashboard (Stripe + Airbnb + toggle)
//   ADMIN_PASSWORD_AIRBNB       -> Airbnb-only view
// Until both are set, this function always answers 501 so admin.html falls
// back to its own built-in check and nothing breaks.
exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const hunkyDory = process.env.ADMIN_PASSWORD_HUNKY_DORY;
  const airbnb = process.env.ADMIN_PASSWORD_AIRBNB;
  if (!hunkyDory || !airbnb) {
    return { statusCode: 501, body: JSON.stringify({ error: 'not configured' }) };
  }

  let password = '';
  try {
    password = (JSON.parse(event.body || '{}').password || '').trim();
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'bad request' }) };
  }

  if (password === hunkyDory) {
    return { statusCode: 200, body: JSON.stringify({ name: 'Hunky-dory admin', role: 'admin' }) };
  }
  if (password === airbnb) {
    return { statusCode: 200, body: JSON.stringify({ name: 'Airbnb admin', role: 'viewer' }) };
  }
  return { statusCode: 401, body: JSON.stringify({ error: 'no match' }) };
};
