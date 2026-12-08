import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAccount } from "@/lib/auth";
import ReviewForm from "@/components/ReviewForm";

export default async function InstitutionPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;const supabase=await createClient();
  const {data:institution}=await supabase.from("institutions").select("*").eq("slug",slug).eq("status","approved").maybeSingle();
  if(!institution) notFound();
  const {data:reviews}=await supabase.from("reviews").select("id,rating,title,body,created_at,profiles(display_name)").eq("institution_id",institution.id).eq("status","published").order("created_at",{ascending:false});
  const {user}=await getAccount();
  return <main className="container py-14">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-leaf">{institution.category}</p>
    <h1 className="serif mt-2 text-4xl sm:text-5xl">{institution.name}</h1>
    <p className="mt-3 text-[#69766e]">{[institution.address,institution.district,"Rwanda"].filter(Boolean).join(" · ")}</p>
    <div className="card mt-7 p-7"><div className="text-2xl font-bold">★ {Number(institution.average_rating||0).toFixed(1)} <span className="text-base font-normal text-[#69766e]">({institution.review_count||0} reviews)</span></div><p className="mt-4 leading-7 text-[#526158]">{institution.description||"More information about this institution will be added."}</p>{institution.website&&<a className="mt-4 inline-block font-bold text-forest underline" href={institution.website} target="_blank" rel="noreferrer">Visit website</a>}</div>
    <section className="mt-12"><h2 className="serif text-3xl">Community reviews</h2>
      {user?<ReviewForm institutionId={institution.id}/>:<p className="mt-4 text-sm text-[#69766e]">Please <a className="font-bold text-forest underline" href="/login">sign in</a> to write a review.</p>}
      <div className="mt-7 space-y-4">{reviews?.map((r:any)=><article key={r.id} className="card p-6"><div className="flex items-center justify-between gap-3"><strong>{r.profiles?.display_name||"RwandaSphere user"}</strong><span className="text-sm font-bold text-[#a87512]">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</span></div>{r.title&&<h3 className="mt-3 font-bold">{r.title}</h3>}<p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#526158]">{r.body}</p><p className="mt-4 text-xs text-[#87928a]">{new Date(r.created_at).toLocaleDateString()}</p></article>)}</div>
    </section>
  </main>;
}
