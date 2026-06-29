import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { postSchema } from "@/lib/validations";
import { getSessionUserId } from "@/lib/auth";
import { uniqueSlug } from "@/lib/slug";

// Create a new post.
export async function POST(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be logged in" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { title, excerpt, content, coverImage, tags, published } = parsed.data;
  const slug = await uniqueSlug(title);

  const post = await prisma.post.create({
    data: {
      title,
      excerpt,
      content,
      coverImage: coverImage || null,
      tags: (tags ?? "").trim(),
      published: published ?? true,
      slug,
      authorId: userId,
    },
    select: { slug: true },
  });

  return NextResponse.json({ ok: true, slug: post.slug });
}
