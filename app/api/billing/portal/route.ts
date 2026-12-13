import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!secret || !appUrl) return NextResponse.json({ error: "Subscription management is not configured yet." }, { status: 503 });
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in to manage your subscription." }, { status: 401 });
    const { data } = await supabase.from("subscriptions").select("customer_id").eq("user_id", user.id).maybeSingle();
    if (!data?.customer_id) return NextResponse.json({ error: "No billing account is linked yet." }, { status: 404 });
    const stripe = new Stripe(secret);
    const session = await stripe.billingPortal.sessions.create({ customer: data.customer_id, return_url: `${appUrl}/premium` });
    return NextResponse.json({ url: session.url });
  } catch { return NextResponse.json({ error: "Could not open subscription management." }, { status: 500 }); }
}
