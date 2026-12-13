"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, LoaderCircle, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Membership = { user: boolean; status?: string };
export default function PremiumPage() {
  const [membership, setMembership] = useState<Membership>({ user: false });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const client = createClient();
    if (!client) return;
    void client.auth.getUser().then(async ({ data }) => {
      if (!data.user) { setMembership({ user: false }); return; }
      const { data: subscription } = await client.from("subscriptions").select("status").eq("user_id", data.user.id).maybeSingle();
      setMembership({ user: true, status: subscription?.status || "inactive" });
    });
    const checkout = new URLSearchParams(window.location.search).get("checkout");
    if (checkout === "success") void Promise.resolve().then(() => setNotice("Checkout completed. Your membership will activate when Stripe confirms the subscription."));
    if (checkout === "cancelled") void Promise.resolve().then(() => setNotice("Checkout cancelled. You can come back whenever you're ready."));
  }, []);
  const billing = async (endpoint: string) => {
    setBusy(true); setError("");
    try {
      const response = await fetch(endpoint, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Billing service is unavailable.");
      if (data.url) window.location.assign(data.url);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Billing service is unavailable."); }
    finally { setBusy(false); }
  };
  const active = membership.status === "active" || membership.status === "trialing";
  return <main className="premium-page"><Link href="/" className="back-link"><ArrowLeft size={15}/> Back to learning</Link><section className="premium-card"><span className="premium-mark"><Sparkles size={22}/></span><p className="eyebrow">CODEMOTION PREMIUM</p><h1>Learn with a tutor<br/>in your corner.</h1><p className="muted">Add guided AI support to your Python and DSA learning journey.</p><div className="premium-benefits"><div><Check size={16}/> Lesson aware AI tutoring and hints</div><div><Check size={16}/> Tutor responses grounded in your current code</div><div><Check size={16}/> Cancel or manage billing from your account</div></div>{notice&&<p className="billing-notice" role="status">{notice}</p>}{error&&<p className="billing-error" role="alert">{error}</p>}{active?<><p className="membership-status">Membership: {membership.status}</p><button className="run-button" disabled={busy} onClick={()=>billing("/api/billing/portal")}>{busy?<LoaderCircle size={15} className="spin"/>:"Manage subscription"}</button></>:membership.user?<button className="run-button" disabled={busy} onClick={()=>billing("/api/billing/checkout")}>{busy?<LoaderCircle size={15} className="spin"/>:"Start Premium"}</button>:<Link className="run-button premium-signin" href="/auth?next=%2Fpremium">Sign in to continue</Link>}<small className="premium-foot">Pricing is shown securely by Stripe during checkout.</small></section></main>;
}
