import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { User } from '@/models/core';
import { connectToDatabase } from '@/lib/db/mongoose';
import { logger } from '@/lib/observability/logger';

// Initialize Stripe (use dummy key if not provided in env)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy', {
  apiVersion: '2026-06-24.dahlia' as any,
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_dummy';

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    // Cryptographically verify that the payload actually came from Stripe
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
  } catch (err: any) {
    logger.error(`Webhook Error: ${err.message}`, { source: 'stripe_webhook' });
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Handle the event securely
  await connectToDatabase();

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      logger.info(`Payment was successful for session: ${session.id}`, {
        source: 'stripe_webhook',
      });

      const userId = session.client_reference_id;
      const customerEmail = session.customer_details?.email;

      if (userId) {
        await User.findByIdAndUpdate(userId, { role: 'PREMIUM_USER' });
      } else if (customerEmail) {
        await User.findOneAndUpdate({ email: customerEmail }, { role: 'PREMIUM_USER' });
      }
      break;
    }
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      logger.info(`Subscription deleted: ${subscription.id}`, { source: 'stripe_webhook' });

      // Fetch the customer from Stripe to get their email
      if (typeof subscription.customer === 'string') {
        const customer = await stripe.customers.retrieve(subscription.customer);
        if (!customer.deleted && customer.email) {
          await User.findOneAndUpdate({ email: customer.email }, { role: 'USER' });
          logger.info(`Revoked premium access for customer: ${customer.email}`, {
            source: 'stripe_webhook',
          });
        } else {
          logger.warn(`Could not find active email for customer ID: ${subscription.customer}`, {
            source: 'stripe_webhook',
          });
        }
      }
      break;
    }
    default:
      logger.info(`Unhandled event type ${event.type}`, { source: 'stripe_webhook' });
  }

  // Return a 200 response to acknowledge receipt of the event
  return NextResponse.json({ received: true });
}
