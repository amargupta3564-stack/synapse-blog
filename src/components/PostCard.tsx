import Link from "next/link";
import { Avatar } from "./Avatar";
import { formatDate, parseTags, readingTime } from "@/lib/format";

export type PostCardData = {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  tags: string;
  content: string;
  createdAt: Date | string;
  author: { name: string; image: string | null };
  _count?: { likes: number; comments: number };
};

export function PostCard({ post }: { post: PostCardData }) {
  const tags = parseTags(post.tags).slice(0, 2);

  return (
    <article className="glass glow-hover group relative flex h-full flex-col overflow-hidden rounded-2xl">
      {/* Stretched link: clicking anywhere on the card opens the post. */}
      <Link
        href={`/blog/${post.slug}`}
        aria-label={post.title}
        className="absolute inset-0 z-10"
      />

      <div className="aspect-[16/9] w-full overflow-hidden bg-white/5">
        {post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverImage}
            alt={post.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-600 to-violet-600">
            <span className="px-6 text-center text-lg font-bold text-white/90 line-clamp-2">
              {post.title}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {tags.length > 0 && (
          <div className="relative z-20 mb-3 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/?tag=${encodeURIComponent(tag)}`}
                className="rounded-full bg-brand-500/15 px-2.5 py-0.5 text-xs font-medium text-brand-200 transition hover:bg-brand-500/25"
              >
                {tag}
              </Link>
            ))}
          </div>
        )}

        <h3 className="text-lg font-bold leading-snug text-white transition group-hover:text-brand-200 line-clamp-2">
          {post.title}
        </h3>
        <p className="mt-2 flex-1 text-sm text-slate-400 line-clamp-3">{post.excerpt}</p>

        <div className="mt-4 flex items-center gap-3 border-t border-white/10 pt-4">
          <Avatar name={post.author.name} image={post.author.image} size={32} />
          <div className="min-w-0 flex-1 text-xs text-slate-400">
            <p className="truncate font-medium text-slate-200">{post.author.name}</p>
            <p>
              {formatDate(post.createdAt)} · {readingTime(post.content)}
            </p>
          </div>
          {post._count && (
            <div className="flex shrink-0 items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 text-rose-400">♥ {post._count.likes}</span>
              <span className="inline-flex items-center gap-1">💬 {post._count.comments}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
