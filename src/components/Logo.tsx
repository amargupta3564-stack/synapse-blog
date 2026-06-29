import Link from "next/link";
import { siteConfig } from "@/lib/site";

// Gradient brand mark — a stylized "synapse" node.
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <span
      className="flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 font-bold text-white shadow-sm"
      style={{ width: size, height: size, fontSize: size * 0.5 }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6} fill="none" aria-hidden>
        <circle cx="6" cy="6" r="2.4" fill="white" />
        <circle cx="18" cy="8" r="2.4" fill="white" />
        <circle cx="12" cy="17" r="2.4" fill="white" />
        <path
          d="M6 6L12 17M18 8L12 17M6 6L18 8"
          stroke="white"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    </span>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <LogoMark size={size} />
      <span className="text-lg font-bold tracking-tight text-white">
        {siteConfig.name}
      </span>
    </Link>
  );
}
