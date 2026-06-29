"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Avatar } from "./Avatar";
import { formatDate, initials } from "@/lib/format";

export type CommentData = {
  id: string;
  content: string;
  createdAt: string | Date;
  author: { id: string; name: string; image: string | null };
};

export function Comments({
  postId,
  initialComments,
  currentUserId,
}: {
  postId: string;
  initialComments: CommentData[];
  currentUserId: string | null;
}) {
  const pathname = usePathname();
  const [comments, setComments] = useState<CommentData[]>(initialComments);
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setError(null);
    setPending(true);

    const res = await fetch(`/api/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    });
    const data = await res.json().catch(() => ({}));
    setPending(false);

    if (!res.ok) {
      setError(data.error ?? "Could not post comment");
      return;
    }
    setComments((c) => [data.comment, ...c]);
    setText("");
  }

  async function remove(id: string) {
    if (!confirm("Delete this comment?")) return;
    const res = await fetch(`/api/comments/${id}`, { method: "DELETE" });
    if (res.ok) setComments((c) => c.filter((x) => x.id !== id));
  }

  return (
    <section className="mt-14 border-t border-white/10 pt-10">
      <h2 className="text-xl font-bold text-white">
        Comments <span className="text-slate-500">({comments.length})</span>
      </h2>

      {currentUserId ? (
        <form onSubmit={submit} className="mt-6">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share your thoughts…"
            rows={3}
            maxLength={1000}
            className="w-full resize-y rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-brand-400/60 focus:ring-2 focus:ring-brand-500/30"
          />
          {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
          <div className="mt-2 flex justify-end">
            <button
              type="submit"
              disabled={pending || !text.trim()}
              className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-50"
            >
              {pending ? "Posting…" : "Post comment"}
            </button>
          </div>
        </form>
      ) : (
        <div className="glass mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
          <p className="text-sm text-slate-300">Sign in to like and join the conversation.</p>
          <Link
            href={`/login?next=${encodeURIComponent(pathname)}`}
            className="rounded-full bg-brand-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            Sign in to comment
          </Link>
        </div>
      )}

      <ul className="mt-8 space-y-6">
        {comments.length === 0 && (
          <li className="text-sm text-slate-500">No comments yet. Be the first!</li>
        )}
        {comments.map((c) => (
          <li key={c.id} className="flex gap-3">
            <Link href={`/author/${c.author.id}`} className="shrink-0">
              <Avatar name={c.author.name} image={c.author.image} size={40} />
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Link
                  href={`/author/${c.author.id}`}
                  className="text-sm font-semibold text-white hover:text-brand-200"
                >
                  {c.author.name || initials(c.author.name)}
                </Link>
                <span className="text-xs text-slate-500">{formatDate(c.createdAt)}</span>
                {currentUserId === c.author.id && (
                  <button
                    onClick={() => remove(c.id)}
                    className="ml-auto text-xs font-medium text-red-400 transition hover:text-red-300"
                  >
                    Delete
                  </button>
                )}
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">{c.content}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
