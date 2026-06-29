import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PostActions } from "@/components/PostActions";
import { Avatar } from "@/components/Avatar";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const posts = await prisma.post.findMany({
    where: { authorId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      published: true,
      views: true,
      createdAt: true,
    },
  });

  const totalViews = posts.reduce((sum, p) => sum + p.views, 0);
  const publishedCount = posts.filter((p) => p.published).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={user.name} image={user.image} size={56} />
          <div>
            <h1 className="text-2xl font-bold text-white">{user.name}</h1>
            <p className="text-sm text-slate-400">{user.email}</p>
          </div>
        </div>
        <Link
          href="/write"
          className="rounded-full bg-brand-600 px-5 py-2.5 font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-500"
        >
          + New post
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        <Stat label="Posts" value={posts.length} />
        <Stat label="Published" value={publishedCount} />
        <Stat label="Total views" value={totalViews} />
      </div>

      <h2 className="mt-12 mb-4 text-lg font-bold text-white">Your posts</h2>

      {posts.length === 0 ? (
        <div className="glass rounded-2xl border-dashed px-6 py-12 text-center">
          <p className="text-slate-300">You haven&apos;t written anything yet.</p>
          <Link
            href="/write"
            className="mt-4 inline-block rounded-full bg-brand-600 px-5 py-2.5 font-semibold text-white transition hover:bg-brand-500"
          >
            Write your first post
          </Link>
        </div>
      ) : (
        <ul className="glass divide-y divide-white/10 overflow-hidden rounded-2xl">
          {posts.map((post) => (
            <li
              key={post.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-white/5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {post.published ? (
                    <Link
                      href={`/blog/${post.slug}`}
                      className="truncate font-semibold text-white hover:text-brand-200"
                    >
                      {post.title}
                    </Link>
                  ) : (
                    <span className="truncate font-semibold text-white">{post.title}</span>
                  )}
                  {!post.published && (
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-medium text-amber-300">
                      Draft
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {formatDate(post.createdAt)} · {post.views} views
                </p>
              </div>
              <PostActions id={post.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass rounded-2xl p-5 text-center">
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{label}</p>
    </div>
  );
}
