"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup" | "recovery";
export default function AuthPage(){
 const router=useRouter();const [mode,setMode]=useState<AuthMode>("signin");const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [sent,setSent]=useState(false);const supabase=createClient();
 const destination=()=>{const path=typeof window!=="undefined"?new URLSearchParams(window.location.search).get("next"):null;return path?.startsWith("/")&&!path.startsWith("//")&&!path.includes("\\")?path:"/account"};
 const submit=async(event:React.FormEvent)=>{event.preventDefault();if(!supabase){setMessage("Email sign-in is not configured yet. Add the Supabase project URL and public key to .env.local.");return}setBusy(true);setMessage("");
  if(mode==="recovery"){const{error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/auth/callback?next=${encodeURIComponent("/auth/reset-password")}`});setBusy(false);if(error){setMessage(error.message);return}setSent(true);setMessage("If an account exists for this email, a password reset link is on its way.");return}
  const next=destination();const result=mode==="signin"?await supabase.auth.signInWithPassword({email,password}):await supabase.auth.signUp({email,password,options:{emailRedirectTo:`${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`}});setBusy(false);if(result.error){setMessage(result.error.message);return}if(mode==="signup"&&!result.data.session){setMessage("Check your email to confirm your account, then sign in here.");return}router.push(next);router.refresh()};
 const changeMode=(next:AuthMode)=>{setMode(next);setMessage("");setSent(false)};
 const recovery=mode==="recovery";
 return <main className="auth-page"><Link href="/" className="back-link"><ArrowLeft size={15}/> CodeMotion Academy</Link><section className="auth-card"><div className="auth-brand"><span className="brand-mark"><Sparkles size={17}/></span><span>CodeMotion</span></div><p className="eyebrow">YOUR LEARNING JOURNEY</p><h1>{recovery?(sent?"Check your inbox.":"Reset your password."):mode==="signin"?"Welcome back.":"Create your account."}</h1><p className="muted">{recovery?"Enter the email address linked to your account and we’ll send a secure reset link.":"Save your lessons and projects so you can pick up where you left off."}</p>
 {!recovery&&<div className="auth-switch"><button type="button" className={mode==="signin"?"active":""} onClick={()=>changeMode("signin")}>Sign in</button><button type="button" className={mode==="signup"?"active":""} onClick={()=>changeMode("signup")}>Create account</button></div>}
 {!sent&&<form onSubmit={submit}><label>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>{!recovery&&<><label>Password<input type="password" minLength={8} autoComplete={mode==="signin"?"current-password":"new-password"} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>{mode==="signin"&&<button type="button" className="forgot-link" onClick={()=>changeMode("recovery")}>Forgot password?</button>}</>}<button className="run-button" disabled={busy}>{busy?<LoaderCircle size={15} className="spin"/>:null}{recovery?"Send reset link":mode==="signin"?"Sign in":"Create account"}</button></form>}
 {message&&<p className="auth-message" role="status">{message}</p>}{recovery&&<button className="auth-back-signin" onClick={()=>changeMode("signin")} type="button"><ArrowLeft size={14}/> Back to sign in</button>}<p className="auth-footnote">{recovery?"The reset link expires for your security.":"Sign in with your email and password. Google sign-in will be added later."}</p></section></main>
}
