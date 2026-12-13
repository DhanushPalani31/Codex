"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton(){const router=useRouter();return <button className="structure-remove" onClick={async()=>{const supabase=createClient();if(supabase)await supabase.auth.signOut();router.push("/");router.refresh()}}><LogOut size={15}/> Sign out</button>}
