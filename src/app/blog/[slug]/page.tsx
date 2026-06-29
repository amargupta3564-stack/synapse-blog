import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import { Markdown } from "@/components/Markdown";
import { Avatar } from "@/components/Avatar";
import { LikeButton } from "@/components/LikeButton";
import { ShareButton } from "@/components/ShareButton";
import { FollowButton } from "@/components/FollowButton";
import { PostOwnerBar } from "@/components/PostOwnerBar";
import { Comments } from "@/components/Comments";
import { formatDate, parseTags, readingTime } from "@/lib/format";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-dynamic";

async function getPost(slug: string) {
  return prisma.post.findFirst({
    where: { slug, published: true },
    include: {
      author: { select: { id: true, name: true, image: true, bio: true } },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };

  const url = `${siteConfig.url}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    keywords: parseTags(post.tags),
    authors: [{ name: post.author.name }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url,
      publishedTime: post.createdAt.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [post.author.name],
      images: post.coverImage ? [{ url: post.coverImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  // Increment view count (fire and forget).
  prisma.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } }).catch(() => {});

  const userId = await getSessionUserId();
  const [likeCount, existingLike, comments, followerCount, existingFollow] = await Promise.all([
    prisma.like.count({ where: { postId: post.id } }),
    userId
      ? prisma.like.findUnique({ where: { postId_userId: { postId: post.id, userId } } })
      : Promise.resolve(null),
    prisma.comment.findMany({
      where: { postId: post.id },
      orderBy: { createdAt: "desc" },
      include: { author: { select: { id: true, name: true, image: true } } },
    }),
    prisma.follow.count({ where: { followingId: post.author.id } }),
    userId
      ? prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: userId, followingId: post.author.id } },
        })
      : Promise.resolve(null),
  ]);

  const isSelf = userId === post.author.id;
  const postUrl = `${siteConfig.url}/blog/${post.slug}`;
  const tags = parseTags(post.tags);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage ? [post.coverImage] : undefined,
    datePublished: post.createdAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Person", name: post.author.name },
    publisher: { "@type": "Organization", name: siteConfig.name },
    mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
    keywords: tags.join(", "),
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link href="/" className="text-sm font-medium text-brand-300 hover:text-brand-200">
        ← Back to articles
      </Link>

      {tags.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Link
              key={tag}
              href={`/?tag=${encodeURIComponent(tag)}`}
              className="rounded-full bg-brand-500/15 px-3 py-1 text-sm font-medium text-brand-200 transition hover:bg-brand-500/25"
            >
              {tag}
            </Link>
          ))}
        </div>
      )}

      <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
        {post.title}
      </h1>
      <p className="mt-4 text-lg text-slate-300">{post.excerpt}</p>

      <div className="mt-6 flex items-center gap-3 border-y border-white/10 py-4">
        <Link href={`/author/${post.author.id}`}>
          <Avatar name={post.author.name} image={post.author.image} size={44} />
        </Link>
        <div className="text-sm">
          <Link
            href={`/author/${post.author.id}`}
            className="font-semibold text-white hover:text-brand-200"
          >
            {post.author.name}
          </Link>
          <p className="text-slate-400">
            {formatDate(post.createdAt)} · {readingTime(post.content)}
          </p>
        </div>
        <div className="ml-auto">
          <FollowButton
            userId={post.author.id}
            initialFollowing={Boolean(existingFollow)}
            initialCount={followerCount}
            isLoggedIn={Boolean(userId)}
            isSelf={isSelf}
            size="sm"
          />
        </div>
      </div>

      {isSelf && <PostOwnerBar postId={post.id} />}

      {post.coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.coverImage}
          alt={post.title}
          className="mt-8 w-full rounded-2xl object-cover"
        />
      )}

      <div className="mt-8">
        <Markdown content={post.content} />
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
        <LikeButton
          postId={post.id}
          initialCount={likeCount}
          initialLiked={Boolean(existingLike)}
          isLoggedIn={Boolean(userId)}
        />
        <ShareButton url={postUrl} title={post.title} />
        <span className="ml-auto text-sm text-slate-500">
          {post.views} {post.views === 1 ? "view" : "views"}
        </span>
      </div>

      <div className="glass mt-12 flex items-start gap-4 rounded-2xl p-6">
        <Link href={`/author/${post.author.id}`}>
          <Avatar name={post.author.name} image={post.author.image} size={48} />
        </Link>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Written by
          </p>
          <Link
            href={`/author/${post.author.id}`}
            className="font-semibold text-white hover:text-brand-200"
          >
            {post.author.name}
          </Link>
          {post.author.bio && <p className="mt-1 text-sm text-slate-300">{post.author.bio}</p>}
          <p className="mt-1 text-xs text-slate-400">
            {followerCount} {followerCount === 1 ? "follower" : "followers"}
          </p>
        </div>
        <FollowButton
          userId={post.author.id}
          initialFollowing={Boolean(existingFollow)}
          initialCount={followerCount}
          isLoggedIn={Boolean(userId)}
          isSelf={isSelf}
          size="sm"
        />
      </div>

      <Comments
        postId={post.id}
        currentUserId={userId}
        initialComments={comments.map((c) => ({
          id: c.id,
          content: c.content,
          createdAt: c.createdAt,
          author: c.author,
        }))}
      />
    </article>
  );
}
