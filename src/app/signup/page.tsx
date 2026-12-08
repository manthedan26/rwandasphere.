"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name,setName]=useState("");const [email,setEmail]=useState("");const [password,setPassword]=useState("");
  const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);const supabase=createClient();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");
    const {error}=await supabase.auth.signUp({email,password,options:{data:{display_name:name}}});
    setBusy(false);setMessage(error?error.message:"Check your email for a confirmation link. Your account will start with standard user permissions.");
  }
  return <main className="container max-w-lg py-16"><div className="card p-8 sm:p-10">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-leaf">Join the community</p><h1 className="serif mt-2 text-4xl">Create an account</h1>
    <form onSubmit={submit} className="mt-8 space-y-4">
      <label className="block text-sm font-semibold">Display name<input required className="field mt-2" value={name} onChange={e=>setName(e.target.value)} /></label>
      <label className="block text-sm font-semibold">Email<input required type="email" className="field mt-2" value={email} onChange={e=>setEmail(e.target.value)} /></label>
      <label className="block text-sm font-semibold">Password<input required minLength={8} type="password" className="field mt-2" value={password} onChange={e=>setPassword(e.target.value)} /><span className="mt-1 block text-xs font-normal text-[#758178]">Use at least 8 characters.</span></label>
      {message&&<p role="status" className="rounded-xl bg-[#edf5ee] p-3 text-sm text-forest">{message}</p>}
      <button disabled={busy} className="btn btn-primary w-full disabled:opacity-50">{busy?"Creating...":"Create account"}</button>
    </form>
    <p className="mt-6 text-sm text-[#69766e]">Already registered? <Link className="font-bold text-forest" href="/login">Sign in</Link></p>
  </div></main>;
}
