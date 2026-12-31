// netlify/functions/stripe-webhook.js
//
// Catches Stripe's "checkout.session.completed" event after a real direct
// payment, writes a confirmed booking the same way bookings.js does, and is
// the hook point for blocking those dates on Airbnb (see note at the bottom).
//
// Needs two environment variables, set in the Netlify dashboard — never in
// this file, never pasted into a chat with Claude or anyone else:
//   STRIPE_SECRET_KEY      your Stripe secret key
//   STRIPE_WEBHOOK_SECRET  from the webhook you register in the Stripe
//                           dashboard, pointing at /.netlify/functions/stripe-webhook
//
// This file is inert until `npm install stripe @netlify/blobs` has been run
// and those two variables are set — it will not run otherwise, and nothing
// here can take a real payment on its own.

const { getStore } = require('@netlify/blobs');

exports.handler = async function (event) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeKey || !webhookSecret) {
    return { statusCode: 501, body: 'Stripe is not configured on this deploy yet.' };
  }

  const stripe = require('stripe')(stripeKey);
  let stripeEvent;
  try {
    stripeEvent = stripe.webhooks.constructEvent(
      event.body,
      event.headers['stripe-signature'],
      webhookSecret
    );
  } catch (err) {
    return { statusCode: 400, body: `Webhook signature verification failed: ${err.message}` };
  }

  if (stripeEvent.type === 'checkout.session.completed') {
    const session = stripeEvent.data.object;
    const store = getStore('bookings');
    const id = 'b' + Date.now() + Math.random().toString(36).slice(2, 7);
    const record = {
      id,
      guest: session.customer_details && session.customer_details.name || 'Stripe guest',
      apartment: (session.metadata && session.metadata.apartment) || 'unknown',
      dates: (session.metadata && session.metadata.dates) || 'pending',
      amount: session.amount_total ? '€' + (session.amount_total / 100).toFixed(2) : 'n/a',
      source: 'Direct (outside Airbnb)',
      status: 'confirmed',
      addedBy: 'Stripe',
      createdAt: Date.now(),
    };
    await store.set(id, JSON.stringify(record));

    // Blocking the dates on Airbnb itself has no API a third party can call —
    // the standard way every multi-channel host does this is an iCal feed:
    // this function's companion (not yet built) would add `record.dates` to
    // a per-apartment iCal feed that Alan and Kasia import once into
    // Airbnb's own calendar-sync settings, so Airbnb stops offering those
    // nights without anyone touching Airbnb directly.
  }

  return { statusCode: 200, body: 'ok' };
};
