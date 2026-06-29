"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Markdown } from "./Markdown";

export type EditablePost = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  tags: string;
  published: boolean;
};

export function PostEditor({ post }: { post?: EditablePost }) {
  const router = useRouter();
  const isEdit = Boolean(post);

  const [title, setTitle] = useState(post?.title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [coverImage, setCoverImage] = useState(post?.coverImage ?? "");
  const [tags, setTags] = useState(post?.tags ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(published: boolean) {
    setError(null);
    setLoading(true);

    const res = await fetch(isEdit ? `/api/posts/${post!.id}` : "/api/posts", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, excerpt, content, coverImage, tags, published }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Something went wrong");
      setLoading(false);
      return;
    }

    if (published && data.slug) {
      router.push(`/blog/${data.slug}`);
    } else {
      router.push("/dashboard");
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Post title…"
        className="w-full border-0 bg-transparent text-3xl font-bold text-white outline-none placeholder:text-slate-600"
      />

      <textarea
        value={excerpt}
        onChange={(e) => setExcerpt(e.target.value)}
        placeholder="Short summary shown on cards and search results (10–300 chars)…"
        rows={2}
        className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-slate-200 outline-none placeholder:text-slate-500 focus:border-brand-400/60 focus:ring-2 focus:ring-brand-500/30"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <input
          value={coverImage}
          onChange={(e) => setCoverImage(e.target.value)}
          placeholder="Cover image URL (optional)"
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-brand-400/60 focus:ring-2 focus:ring-brand-500/30"
        />
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Tags, comma separated (e.g. LLM, NLP)"
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-brand-400/60 focus:ring-2 focus:ring-brand-500/30"
        />
      </div>

      <div>
        <div className="mb-2 flex gap-2">
          <TabButton active={tab === "write"} onClick={() => setTab("write")}>
            Write
          </TabButton>
          <TabButton active={tab === "preview"} onClick={() => setTab("preview")}>
            Preview
          </TabButton>
          <span className="ml-auto self-center text-xs text-slate-500">
            Markdown supported
          </span>
        </div>

        {tab === "write" ? (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={"Write your story in Markdown…\n\n## Heading\n\nA paragraph with **bold** and a [link](https://example.com)."}
            rows={18}
            className="w-full resize-y rounded-lg border border-white/10 bg-white/5 px-4 py-3 font-mono text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400/60 focus:ring-2 focus:ring-brand-500/30"
          />
        ) : (
          <div className="glass min-h-[28rem] rounded-lg px-4 py-3">
            {content.trim() ? (
              <Markdown content={content} />
            ) : (
              <p className="text-slate-500">Nothing to preview yet.</p>
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => submit(true)}
          disabled={loading}
          className="rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-500 disabled:opacity-60"
        >
          {loading ? "Saving…" : isEdit ? "Update & publish" : "Publish"}
        </button>
        <button
          onClick={() => submit(false)}
          disabled={loading}
          className="rounded-full border border-white/15 px-6 py-2.5 font-semibold text-slate-200 transition hover:bg-white/5 disabled:opacity-60"
        >
          Save as draft
        </button>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      type="button"
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
        active ? "bg-brand-600 text-white" : "text-slate-300 hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}
