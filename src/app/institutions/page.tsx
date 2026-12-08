import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function InstitutionsPage({searchParams}:{searchParams:Promise<{q?:string;category?:string}>}) {
  const params=await searchParams;const supabase=await createClient();
  let query=supabase.from("institutions").select("id,name,slug,category,district,average_rating,review_count,description").eq("status","approved").order("name");
  if(params.q) query=query.ilike("name",`%${params.q}%`);
  if(params.category) query=query.eq("category",params.category);
  const {data:items}=await query.limit(100);
  return <main className="container py-14">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-leaf">Rwanda directory</p><h1 className="serif mt-2 text-4xl">Discover institutions</h1>
    <form className="mt-7 flex flex-col gap-2 sm:flex-row"><input className="field" name="q" defaultValue={params.q} placeholder="Search by institution name"/><button className="btn btn-primary">Search</button></form>
    {!items?.length?<div className="card mt-8 p-8 text-center text-[#69766e]">No approved institution profiles found yet.</div>:
    <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{items.map(x=><Link href={`/institutions/${x.slug}`} key={x.id} className="card p-6 hover:shadow-soft">
      <p className="text-xs font-bold uppercase tracking-wider text-leaf">{x.category}</p><h2 className="serif mt-2 text-2xl">{x.name}</h2><p className="mt-2 text-sm text-[#69766e]">{x.district||"Rwanda"}</p><p className="mt-4 text-sm text-[#526158]">{x.description||"Institution profile"}</p><p className="mt-5 border-t pt-4 text-sm font-semibold">★ {Number(x.average_rating||0).toFixed(1)} <span className="font-normal text-[#69766e]">({x.review_count||0} reviews)</span></p>
    </Link>)}</div>}
  </main>;
}
