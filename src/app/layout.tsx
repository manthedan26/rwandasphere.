import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "RwandaSphere — Discover. Review. Trust.",
  description: "Discover institutions across Rwanda and share genuine experiences."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <header className="border-b border-[#e4e9e2] bg-[#fbfbf7]">
      <div className="container flex h-[78px] items-center justify-between gap-4">
        <Link href="/" aria-label="RwandaSphere home"><img src="/logo.svg" alt="RwandaSphere" className="h-14 w-auto" /></Link>
        <nav className="flex items-center gap-5 text-sm font-semibold">
          <Link href="/institutions" className="hidden sm:block hover:text-leaf">Explore</Link>
          <Link href="/dashboard" className="hidden sm:block hover:text-leaf">My account</Link>
          <Link href="/login" className="btn btn-primary !px-5 !py-2.5">Sign in</Link>
        </nav>
      </div>
    </header>
    {children}
    <footer className="mt-20 border-t border-[#e2e8e1] bg-white py-9">
      <div className="container flex flex-col justify-between gap-3 text-sm text-[#66736c] sm:flex-row">
        <span>© {new Date().getFullYear()} RwandaSphere. Built for Rwanda.</span>
        <span>Discover · Review · Trust</span>
      </div>
    </footer>
  </body></html>;
}
