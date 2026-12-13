import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import Stripe from "stripe";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const signingSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !signingSecret || !supabaseUrl || !serviceKey) return new Response("Billing webhook is not configured", { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Missing Stripe signature", { status: 400 });
  const stripe = new Stripe(secret);
  let event: Stripe.Event;
  try { event = stripe.webhooks.constructEvent(await request.text(), signature, signingSecret); }
  catch { return new Response("Invalid Stripe signature", { status: 400 }); }

  const supabase = createSupabaseClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  let subscription: Stripe.Subscription | null = null;
  if (event.type.startsWith("customer.subscription.")) subscription = event.data.object as Stripe.Subscription;
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
    if (subscriptionId) subscription = await stripe.subscriptions.retrieve(subscriptionId);
  }
  if (!subscription) return new Response("Event received", { status: 200 });
  const userId = subscription.metadata.user_id;
  if (!userId) return new Response("Subscription has no linked user", { status: 400 });
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
  const priceId = subscription.items.data[0]?.price.id || null;
  const periodEnd = subscription.items.data[0]?.current_period_end;
  const { error } = await supabase.from("subscriptions").upsert({
    user_id: userId,
    customer_id: customerId,
    subscription_id: subscription.id,
    status: subscription.status,
    price_id: priceId,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    updated_at: new Date().toISOString()
  });
  if (error) return new Response("Could not save subscription", { status: 500 });
  return new Response("Subscription updated", { status: 200 });
}
