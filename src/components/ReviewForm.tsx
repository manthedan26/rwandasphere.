"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function ReviewForm({institutionId}:{institutionId:string}) {
  const [rating,setRating]=useState("5");const [title,setTitle]=useState("");const [body,setBody]=useState("");
  const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);const supabase=createClient();const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");
    const {data:{user}}=await supabase.auth.getUser();if(!user){setMessage("Please sign in first.");setBusy(false);return;}
    const {error}=await supabase.from("reviews").insert({institution_id:institutionId,user_id:user.id,rating:Number(rating),title,body});
    setBusy(false);if(error){setMessage(error.message);return;}setMessage("Your review has been submitted for moderation.");setTitle("");setBody("");router.refresh();
  }
  return <form onSubmit={submit} className="card mt-5 p-6">
    <h3 className="serif text-xl">Share your experience</h3>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-semibold">Your rating<select className="field mt-2" value={rating} onChange={e=>setRating(e.target.value)}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} star{n>1?"s":""}</option>)}</select></label>
      <label className="text-sm font-semibold">Review title<input className="field mt-2" value={title} onChange={e=>setTitle(e.target.value)} maxLength={120} placeholder="Summarize your experience"/></label>
    </div>
    <label className="mt-4 block text-sm font-semibold">Your experience<textarea required minLength={10} maxLength={4000} rows={4} className="field mt-2" value={body} onChange={e=>setBody(e.target.value)} placeholder="Describe your genuine experience..."/></label>
    {message&&<p className="mt-3 text-sm text-forest">{message}</p>}
    <button disabled={busy} className="btn btn-primary mt-4">{busy?"Submitting...":"Submit review"}</button>
    <p className="mt-3 text-xs text-[#7b887f]">Reviews may be checked against our community guidelines before publication.</p>
  </form>;
}
