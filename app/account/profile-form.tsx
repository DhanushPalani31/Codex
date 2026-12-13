"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ProfileForm({userId,name,email}:{userId:string;name:string;email:string}){
 const router=useRouter();const[value,setValue]=useState(name);const[busy,setBusy]=useState(false);const[notice,setNotice]=useState("");const[error,setError]=useState("");
 const save=async(event:React.FormEvent<HTMLFormElement>)=>{event.preventDefault();const displayName=value.trim();if(displayName.length<2||displayName.length>40){setError("Use a name between 2 and 40 characters.");return}const supabase=createClient();if(!supabase){setError("Profile updates need a configured Supabase project.");return}setBusy(true);setError("");setNotice("");const{data,error:updateError}=await supabase.from("profiles").update({display_name:displayName,updated_at:new Date().toISOString()}).eq("id",userId).select("id").maybeSingle();let saveError=updateError;if(!saveError&&!data){const result=await supabase.from("profiles").insert({id:userId,display_name:displayName});saveError=result.error}setBusy(false);if(saveError){setError(saveError.message);return}setNotice("Profile saved.");router.refresh()};
 return <section className="account-profile"><div><p className="eyebrow">PROFILE SETTINGS</p><h2>Your details</h2><p className="muted">Your name appears on your learning space. Your sign-in email stays private.</p></div><form onSubmit={save}><label>Display name<input value={value} onChange={event=>setValue(event.target.value)} maxLength={40} minLength={2} autoComplete="name" required/></label><label>Email address<input value={email} readOnly aria-readonly="true"/></label><button className="save-button" disabled={busy}>{busy?<LoaderCircle size={15} className="spin"/>:<Save size={15}/>} Save profile</button>{notice&&<p className="profile-notice" role="status">{notice}</p>}{error&&<p className="profile-error" role="alert">{error}</p>}</form></section>;
}
