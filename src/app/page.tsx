import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import { PostCard } from "@/components/PostCard";
import { SearchBar } from "@/components/SearchBar";
import { Reveal } from "@/components/Reveal";
import { siteConfig } from "@/lib/site";
import { parseTags } from "@/lib/format";

// Always fetch the latest posts.
export const dynamic = "force-dynamic";

const postSelect = {
  slug: true,
  title: true,
  excerpt: true,
  coverImage: true,
  tags: true,
  content: true,
  createdAt: true,
  author: { select: { name: true, image: true } },
  _count: { select: { likes: true, comments: true } },
} satisfies Prisma.PostSelect;

async function getPopularTags(): Promise<string[]> {
  const all = await prisma.post.findMany({
    where: { published: true },
    select: { tags: true },
  });
  const counts = new Map<string, number>();
  for (const p of all) {
    for (const tag of parseTags(p.tags)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([tag]) => tag);
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string }>;
}) {
  const { q, tag } = await searchParams;
  const query = q?.trim();
  const activeTag = tag?.trim();
  const isFiltering = Boolean(query || activeTag);

  const where: Prisma.PostWhereInput = { published: true };
  if (query) {
    where.OR = [
      { title: { contains: query } },
      { excerpt: { contains: query } },
      { content: { contains: query } },
      { tags: { contains: query } },
    ];
  }
  if (activeTag) {
    where.tags = { contains: activeTag };
  }

  const [posts, popularTags, userId, totalPosts, totalWriters] = await Promise.all([
    prisma.post.findMany({ where, orderBy: { createdAt: "desc" }, take: 30, select: postSelect }),
    getPopularTags(),
    getSessionUserId(),
    prisma.post.count({ where: { published: true } }),
    prisma.user.count(),
  ]);

  const isLoggedIn = Boolean(userId);
  const [featured, ...rest] = posts;
  const showFeatured = !isFiltering && featured;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <span className="animate-fade-up glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium text-brand-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-brand-400" />
            A community blog for the AI era
          </span>
          <h1 className="animate-fade-up delay-100 mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl">
            Read, write &amp; share{" "}
            <span className="gradient-text text-glow">AI ideas</span>
          </h1>
          <p className="animate-fade-up delay-200 mx-auto mt-6 max-w-2xl text-lg text-slate-300">
            Publish your own articles, grow an audience, and connect with people who
            build with AI. Like, comment, follow — it&apos;s your stage.
          </p>

          <div className="animate-fade-up delay-300 mt-8 flex flex-col items-center gap-4">
            <SearchBar initialQuery={query ?? ""} />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href={isLoggedIn ? "/write" : "/signup?next=/write"}
                className="rounded-full bg-brand-600 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-600/40 transition hover:-translate-y-0.5 hover:bg-brand-500"
              >
                ✍️ Start writing
              </Link>
              <Link
                href="#how"
                className="glass rounded-full px-6 py-3 font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:text-white"
              >
                How it works
              </Link>
            </div>
          </div>

          <div className="animate-fade-in delay-400 mt-10 flex items-center justify-center gap-8 text-sm text-slate-400">
            <span>
              <strong className="text-white">{totalPosts}</strong> articles
            </span>
            <span className="h-4 w-px bg-white/20" />
            <span>
              <strong className="text-white">{totalWriters}</strong> writers
            </span>
          </div>

          {popularTags.length > 0 && (
            <div className="animate-fade-in delay-400 mt-8 flex flex-wrap items-center justify-center gap-2">
              <span className="text-sm text-slate-400">Popular:</span>
              {popularTags.map((t) => (
                <Link
                  key={t}
                  href={`/?tag=${encodeURIComponent(t)}`}
                  className={`rounded-full border px-3 py-1 text-sm font-medium transition hover:-translate-y-0.5 ${
                    activeTag === t
                      ? "border-brand-400 bg-brand-600 text-white"
                      : "border-white/10 bg-white/5 text-slate-300 hover:border-brand-400/50 hover:text-white"
                  }`}
                >
                  {t}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works — onboarding for new visitors */}
      {!isFiltering && <HowItWorks isLoggedIn={isLoggedIn} />}

      {/* Posts */}
      <section id="latest" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        {isFiltering && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white">
              {query && (
                <>
                  Results for <span className="text-brand-300">“{query}”</span>
                </>
              )}
              {activeTag && (
                <>
                  Articles tagged <span className="text-brand-300">“{activeTag}”</span>
                </>
              )}
              <span className="ml-2 text-base font-normal text-slate-500">({posts.length})</span>
            </h2>
            <Link href="/" className="text-sm font-semibold text-brand-300 hover:text-brand-200">
              ← Clear filter
            </Link>
          </div>
        )}

        {posts.length === 0 ? (
          isFiltering ? (
            <NoResults />
          ) : (
            <EmptyState />
          )
        ) : (
          <>
            {!isFiltering && (
              <h2 className="mb-8 text-2xl font-bold text-white">Latest articles</h2>
            )}

            {showFeatured && (
              <Reveal>
                <Link
                  href={`/blog/${featured.slug}`}
                  className="glass glow-hover group mb-12 grid overflow-hidden rounded-3xl md:grid-cols-2"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-white/5 md:aspect-auto">
                    {featured.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={featured.coverImage}
                        alt={featured.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full min-h-56 w-full items-center justify-center bg-gradient-to-br from-brand-600 to-violet-600 p-8">
                        <span className="text-center text-2xl font-bold text-white/90">
                          {featured.title}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-center p-8">
                    <span className="text-sm font-semibold uppercase tracking-wide text-brand-300">
                      ⭐ Featured
                    </span>
                    <h3 className="mt-2 text-2xl font-bold text-white group-hover:text-brand-200">
                      {featured.title}
                    </h3>
                    <p className="mt-3 text-slate-300 line-clamp-3">{featured.excerpt}</p>
                    <p className="mt-4 text-sm font-medium text-slate-400">
                      By {featured.author.name}
                    </p>
                  </div>
                </Link>
              </Reveal>
            )}

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(isFiltering ? posts : rest).map((post, i) => (
                <Reveal key={post.slug} delay={(i % 3) * 80}>
                  <PostCard post={post} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Bottom CTA */}
      {!isFiltering && <BottomCTA isLoggedIn={isLoggedIn} />}
    </div>
  );
}

function HowItWorks({ isLoggedIn }: { isLoggedIn: boolean }) {
  const steps = [
    {
      icon: "👤",
      title: "1. Create your account",
      desc: "Sign up free in seconds. Your profile becomes your home for everything you publish.",
    },
    {
      icon: "✍️",
      title: "2. Write in the editor",
      desc: "Click “Write”, type your article in a clean Markdown editor with live preview, add a cover image and tags.",
    },
    {
      icon: "🚀",
      title: "3. Publish & grow",
      desc: "Hit publish — your post goes live on the homepage. Readers like, comment, share, and follow you.",
    },
  ];

  return (
    <section id="how" className="border-y border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Reveal>
          <div className="text-center">
            <span className="text-sm font-semibold uppercase tracking-wide text-brand-300">
              New here?
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white">
              Start your blog in 3 simple steps
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-300">
              Anyone can write on {siteConfig.name}. Here&apos;s exactly how it works.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 120}>
              <div className="glass glow-hover group h-full rounded-2xl p-7">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-violet-500/20 text-3xl ring-1 ring-white/10 transition group-hover:scale-110">
                  {s.icon}
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-10 text-center">
            <Link
              href={isLoggedIn ? "/write" : "/signup"}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3 font-semibold text-white shadow-lg shadow-brand-600/40 transition hover:-translate-y-0.5 hover:bg-brand-500"
            >
              {isLoggedIn ? "Write your first post" : "Create free account"} →
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function BottomCTA({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-violet-600 px-8 py-14 text-center text-white shadow-2xl shadow-brand-900/40">
          <h2 className="relative text-3xl font-bold sm:text-4xl">Your ideas deserve readers</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-white/90">
            Join the community and publish your first AI article today. It&apos;s free.
          </p>
          <Link
            href={isLoggedIn ? "/write" : "/signup"}
            className="relative mt-7 inline-block rounded-full bg-white px-7 py-3 font-semibold text-brand-700 shadow-lg transition hover:-translate-y-0.5"
          >
            {isLoggedIn ? "Start writing" : "Get started — it's free"}
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

function NoResults() {
  return (
    <div className="glass mx-auto max-w-md rounded-3xl px-8 py-16 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-2xl">
        🔍
      </div>
      <h2 className="text-xl font-bold text-white">Nothing found</h2>
      <p className="mt-2 text-slate-300">Try a different keyword or browse all articles.</p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-500"
      >
        View all articles
      </Link>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="glass mx-auto max-w-md rounded-3xl px-8 py-16 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/20 text-2xl ring-1 ring-white/10">
        ✍️
      </div>
      <h2 className="text-xl font-bold text-white">No articles yet</h2>
      <p className="mt-2 text-slate-300">
        Be the first to publish. Create an account and share your AI knowledge.
      </p>
      <Link
        href="/signup"
        className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-500"
      >
        Write the first post
      </Link>
    </div>
  );
}
