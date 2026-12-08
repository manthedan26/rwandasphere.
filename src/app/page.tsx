import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const categories = ["Hotels & accommodation","Healthcare","Education","Restaurants","Financial services","Other businesses"];

export default async function Home() {
  const supabase = await createClient();
  const { data: institutions } = await supabase.from("institutions")
    .select("id,name,slug,category,district,average_rating,review_count,description")
    .eq("status","approved").order("created_at",{ascending:false}).limit(6);
  return <main>
    <section className="relative overflow-hidden bg-[#102c23] py-20 text-white sm:py-28">
      <div className="absolute -right-20 -top-24 h-96 w-96 rounded-full border border-white/10" />
      <div className="absolute -right-5 -top-10 h-64 w-64 rounded-full border border-white/10" />
      <div className="container relative">
        <p className="mb-5 text-xs font-bold uppercase tracking-[.28em] text-[#e4b44c]">A clearer view of Rwanda</p>
        <h1 className="serif max-w-3xl text-5xl leading-[1.08] sm:text-7xl">Find places.<br/><span className="text-[#a8d6b8]">Hear real experiences.</span></h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-white/75">Discover institutions across Rwanda, read experiences from others and share your own.</p>
        <form action="/institutions" className="mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row">
          <input name="q" placeholder="Search hotels, hospitals, universities..." className="min-w-0 flex-1 rounded-xl px-4 py-3 text-[#14241f] outline-none" />
          <button className="btn btn-primary rounded-xl">Search institutions</button>
        </form>
        <p className="mt-4 text-sm text-white/55">Discover · Review · Trust</p>
      </div>
    </section>
    <section className="container py-14">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[.2em] text-leaf">Explore Rwanda</p><h2 className="serif mt-2 text-3xl">Browse by category</h2></div>
        <Link href="/institutions" className="text-sm font-bold text-forest">View all →</Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c,i)=><Link key={c} href={`/institutions?category=${encodeURIComponent(c)}`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:shadow-soft">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#eaf2eb] text-lg font-bold text-forest">{["H","✚","E","R","F","＋"][i]}</span>
          <span className="font-semibold">{c}</span><span className="ml-auto text-[#7b8a80]">↗</span>
        </Link>)}
      </div>
    </section>
    <section className="container pb-8">
      <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[.2em] text-leaf">Recently added</p><h2 className="serif mt-2 text-3xl">Explore institutions</h2></div>
      {!institutions?.length ? <div className="card p-8 text-center text-[#65736a]">Institution profiles will appear here after they are added and approved.</div> :
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{institutions.map(x=><Link href={`/institutions/${x.slug}`} key={x.id} className="card p-6 transition hover:-translate-y-1 hover:shadow-soft">
        <p className="text-xs font-bold uppercase tracking-wider text-leaf">{x.category}</p><h3 className="serif mt-2 text-2xl">{x.name}</h3>
        <p className="mt-2 text-sm text-[#718077]">{x.district || "Rwanda"}</p>
        <p className="mt-4 line-clamp-2 text-sm leading-6 text-[#526158]">{x.description || "Discover this institution on RwandaSphere."}</p>
        <div className="mt-5 border-t border-[#edf0eb] pt-4 text-sm font-semibold">★ {Number(x.average_rating || 0).toFixed(1)} <span className="font-normal text-[#78857d]">({x.review_count || 0} reviews)</span></div>
      </Link>)}</div>}
    </section>
  </main>;
}
