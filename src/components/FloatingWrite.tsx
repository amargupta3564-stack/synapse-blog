import Link from "next/link";
import { getSessionUserId } from "@/lib/auth";

// A floating action button so writing is always one tap away for logged-in users.
export async function FloatingWrite() {
  const userId = await getSessionUserId();
  if (!userId) return null;

  return (
    <Link
      href="/write"
      aria-label="Write a new post"
      className="group fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-brand-600 px-5 py-4 font-semibold text-white shadow-xl shadow-brand-600/30 transition hover:-translate-y-1 hover:bg-brand-700"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 group-hover:max-w-[6rem] sm:inline">
        Write
      </span>
    </Link>
  );
}
