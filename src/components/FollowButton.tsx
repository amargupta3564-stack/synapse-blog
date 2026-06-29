"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function FollowButton({
  userId,
  initialFollowing,
  initialCount,
  isLoggedIn,
  isSelf,
  size = "md",
}: {
  userId: string;
  initialFollowing: boolean;
  initialCount: number;
  isLoggedIn: boolean;
  isSelf: boolean;
  size?: "sm" | "md";
}) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);

  if (isSelf) return null;

  async function toggle() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    if (pending) return;

    const next = !following;
    setFollowing(next);
    setCount((c) => c + (next ? 1 : -1));
    setPending(true);

    const res = await fetch(`/api/users/${userId}/follow`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setFollowing(data.following);
      setCount(data.count);
    } else {
      setFollowing(!next);
      setCount((c) => c + (next ? -1 : 1));
    }
    setPending(false);
  }

  const pad = size === "sm" ? "px-4 py-1.5 text-sm" : "px-5 py-2.5";

  return (
    <button
      onClick={toggle}
      disabled={pending}
      className={`rounded-full font-semibold transition disabled:opacity-60 ${pad} ${
        following
          ? "border border-white/15 bg-white/5 text-slate-200 hover:border-rose-500/40 hover:text-rose-400"
          : "bg-brand-600 text-white shadow-lg shadow-brand-600/30 hover:bg-brand-500"
      }`}
    >
      {following ? "Following ✓" : "Follow"}
    </button>
  );
}
