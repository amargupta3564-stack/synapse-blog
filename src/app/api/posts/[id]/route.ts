import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { postSchema } from "@/lib/validations";
import { getSessionUserId } from "@/lib/auth";

// Update an existing post (only the author may edit).
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "You must be logged in" }, { status: 401 });

  const post = await prisma.post.findUnique({ where: { id }, select: { authorId: true } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (post.authorId !== userId) {
    return NextResponse.json({ error: "You can only edit your own posts" }, { status: 403 });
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
  const updated = await prisma.post.update({
    where: { id },
    data: {
      title,
      excerpt,
      content,
      coverImage: coverImage || null,
      tags: (tags ?? "").trim(),
      published: published ?? true,
    },
    select: { slug: true },
  });

  return NextResponse.json({ ok: true, slug: updated.slug });
}

// Delete a post (only the author may delete).
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "You must be logged in" }, { status: 401 });

  const post = await prisma.post.findUnique({ where: { id }, select: { authorId: true } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (post.authorId !== userId) {
    return NextResponse.json({ error: "You can only delete your own posts" }, { status: 403 });
  }

  await prisma.post.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
