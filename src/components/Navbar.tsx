import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "./Avatar";
import { LogoutButton } from "./LogoutButton";
import { Logo } from "./Logo";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="glass-strong sticky top-0 z-40 border-b border-white/10">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo size={32} />

        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="hidden text-sm font-medium text-slate-300 transition hover:text-white sm:block"
          >
            Explore
          </Link>

          {user ? (
            <>
              <Link
                href="/write"
                className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-500"
              >
                Write
              </Link>
              <Link
                href="/dashboard"
                className="hidden text-sm font-medium text-slate-300 transition hover:text-white sm:block"
              >
                Dashboard
              </Link>
              <LogoutButton />
              <Link href="/dashboard" title={user.name}>
                <Avatar name={user.name} image={user.image} size={36} />
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-slate-300 transition hover:text-white"
              >
                Sign in
              </Link>
              {/* Visible to everyone — clicking sends guests to login first. */}
              <Link
                href="/write"
                className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-500"
              >
                ✍️ Write a blog
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
