import Stripe from 'stripe';

let client: Stripe | null = null;

/** Lazily created so builds and pages that never touch Stripe don't need the key. */
export function getStripe() {
  if (!client) {
    if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is not set');
    client = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return client;
}
