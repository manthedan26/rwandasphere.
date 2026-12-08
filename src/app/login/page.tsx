"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  const router=useRouter(); const supabase=createClient();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");
    const {error}=await supabase.auth.signInWithPassword({email,password});
    setBusy(false); if(error){setMessage(error.message);return;} router.push("/dashboard");router.refresh();
  }
  return <main className="container max-w-lg py-16"><div className="card p-8 sm:p-10">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-leaf">Welcome back</p><h1 className="serif mt-2 text-4xl">Sign in</h1>
    <p className="mt-3 text-sm text-[#69766e]">One account for your RwandaSphere experience.</p>
    <form onSubmit={submit} className="mt-8 space-y-4">
      <label className="block text-sm font-semibold">Email<input required type="email" className="field mt-2" value={email} onChange={e=>setEmail(e.target.value)} /></label>
      <label className="block text-sm font-semibold">Password<input required type="password" className="field mt-2" value={password} onChange={e=>setPassword(e.target.value)} /></label>
      {message&&<p role="alert" className="text-sm text-red-700">{message}</p>}
      <button disabled={busy} className="btn btn-primary w-full disabled:opacity-50">{busy?"Signing in...":"Sign in"}</button>
    </form>
    <p className="mt-6 text-sm text-[#69766e]">New to RwandaSphere? <Link className="font-bold text-forest" href="/signup">Create an account</Link></p>
  </div></main>;
}
