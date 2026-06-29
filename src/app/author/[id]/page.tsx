import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import { PostCard } from "@/components/PostCard";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { Reveal } from "@/components/Reveal";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-dynamic";

async function getAuthor(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      bio: true,
      image: true,
      _count: { select: { followers: true, following: true } },
      posts: {
        where: { published: true },
        orderBy: { createdAt: "desc" },
        select: {
          slug: true,
          title: true,
          excerpt: true,
          coverImage: true,
          tags: true,
          content: true,
          createdAt: true,
          author: { select: { name: true, image: true } },
          _count: { select: { likes: true, comments: true } },
        },
      },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const author = await getAuthor(id);
  if (!author) return { title: "Author not found" };
  return {
    title: `${author.name} — Articles`,
    description: author.bio ?? `Articles written by ${author.name} on ${siteConfig.name}.`,
    alternates: { canonical: `${siteConfig.url}/author/${author.id}` },
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const author = await getAuthor(id);
  if (!author) notFound();

  const userId = await getSessionUserId();
  const isSelf = userId === author.id;
  const existingFollow =
    userId && !isSelf
      ? await prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: userId, followingId: author.id } },
        })
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="animate-fade-up flex flex-col items-center text-center">
        <div className="rounded-full bg-gradient-to-br from-brand-400 to-violet-400 p-1 shadow-lg shadow-brand-600/30">
          <div className="rounded-full bg-[#05060f] p-1">
            <Avatar name={author.name} image={author.image} size={88} />
          </div>
        </div>
        <h1 className="mt-4 text-3xl font-bold text-white">{author.name}</h1>
        {author.bio && <p className="mt-2 max-w-xl text-slate-300">{author.bio}</p>}

        <div className="mt-4 flex items-center gap-6 text-sm">
          <span>
            <strong className="text-white">{author.posts.length}</strong>{" "}
            <span className="text-slate-400">articles</span>
          </span>
          <span>
            <strong className="text-white">{author._count.followers}</strong>{" "}
            <span className="text-slate-400">followers</span>
          </span>
          <span>
            <strong className="text-white">{author._count.following}</strong>{" "}
            <span className="text-slate-400">following</span>
          </span>
        </div>

        <div className="mt-6">
          <FollowButton
            userId={author.id}
            initialFollowing={Boolean(existingFollow)}
            initialCount={author._count.followers}
            isLoggedIn={Boolean(userId)}
            isSelf={isSelf}
          />
        </div>
      </div>

      <div className="mt-12">
        {author.posts.length === 0 ? (
          <p className="text-center text-slate-400">No published articles yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {author.posts.map((post, i) => (
              <Reveal key={post.slug} delay={(i % 3) * 80}>
                <PostCard post={post} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
