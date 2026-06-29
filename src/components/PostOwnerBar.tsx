"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

// Shown on a blog post only to its author: quick Edit / Delete controls.
export function PostOwnerBar({ postId }: { postId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm("Delete this post permanently? This cannot be undone.")) return;
    setDeleting(true);
    const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    if (res.ok) {
      // Post is gone — send the author home.
      router.push("/");
      router.refresh();
    } else {
      setDeleting(false);
      alert("Could not delete the post. Please try again.");
    }
  }

  return (
    <div className="glass mt-6 flex flex-wrap items-center gap-3 rounded-xl px-4 py-3">
      <span className="text-sm font-medium text-slate-300">This is your post —</span>
      <Link
        href={`/edit/${postId}`}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 text-sm font-semibold text-slate-100 transition hover:border-brand-400/50 hover:text-brand-200"
      >
        ✏️ Edit
      </Link>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 px-4 py-1.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/15 disabled:opacity-50"
      >
        🗑️ {deleting ? "Deleting…" : "Delete"}
      </button>
    </div>
  );
}
