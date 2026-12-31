// netlify/functions/bookings.js
//
// Real, persistent bookings storage, hosted on Netlify instead of this
// Claude artifact. This replaces admin.html's `claude.use('db')` calls once
// it's deployed — see README-netlify-functions.txt for the one-line swap.
//
// Storage: Netlify Blobs (built into Netlify, no external database to pay
// for or configure — npm install @netlify/blobs, already assumed present
// once this ships via `netlify deploy` or a connected GitHub repo).
//
// Auth note: this endpoint is intentionally unauthenticated at the HTTP
// level — same honest trade-off as admin.html's password gate today. If
// that's not enough once this is live for real, the fix is a Netlify
// Identity / JWT check at the top of this function, not something to
// bolt on casually.

const { getStore } = require('@netlify/blobs');

exports.handler = async function (event) {
  const store = getStore('bookings');
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  };

  if (event.httpMethod === 'GET') {
    const { blobs } = await store.list();
    const bookings = await Promise.all(
      blobs.map(async (b) => JSON.parse(await store.get(b.key)))
    );
    return { statusCode: 200, headers, body: JSON.stringify(bookings) };
  }

  if (event.httpMethod === 'POST') {
    let data;
    try {
      data = JSON.parse(event.body || '{}');
    } catch (e) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Bad JSON' }) };
    }
    if (!data.guest || !data.apartment || !data.dates) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'guest, apartment and dates are required' }) };
    }
    const id = 'b' + Date.now() + Math.random().toString(36).slice(2, 7);
    const record = { id, status: 'confirmed', createdAt: Date.now(), ...data };
    await store.set(id, JSON.stringify(record));
    return { statusCode: 200, headers, body: JSON.stringify(record) };
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
};
