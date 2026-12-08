import Link from "next/link";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/auth";
import { signOut } from "./signout";

export default async function Dashboard() {
  const {user,profile}=await getAccount();
  if(!user) redirect("/login");
  return <main className="container py-14">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-leaf">Your account</p>
    <h1 className="serif mt-2 text-4xl">Welcome, {profile?.display_name || user.email}</h1>
    <p className="mt-3 text-[#69766e]">Account category: <strong className="capitalize text-forest">{profile?.role || "user"}</strong></p>
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <Link href="/institutions" className="card p-6"><h2 className="serif text-2xl">Discover institutions</h2><p className="mt-2 text-sm text-[#69766e]">Find places and read community experiences.</p></Link>
      <div className="card p-6"><h2 className="serif text-2xl">Your next step</h2><p className="mt-2 text-sm text-[#69766e]">{profile?.role==="institution"?"Your institution management tools will appear here.":profile?.role==="admin"?"Administrator tools will appear here.":"You can browse institutions. Review posting is enabled after the database is configured."}</p></div>
    </div>
    <form action={signOut} className="mt-8"><button className="btn btn-light">Sign out</button></form>
  </main>;
}
