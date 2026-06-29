import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="glass-strong mt-20 border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <LogoMark size={28} />
            <span className="font-semibold text-white">{siteConfig.name}</span>
          </div>
          <p className="text-sm text-slate-400">{siteConfig.tagline}</p>
          <div className="flex gap-6 text-sm text-slate-400">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <Link href="/write" className="transition hover:text-white">
              Write
            </Link>
            <Link href="/signup" className="transition hover:text-white">
              Join
            </Link>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {siteConfig.name}. Built for the AI community.
        </p>
      </div>
    </footer>
  );
}
