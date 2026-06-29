import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";

// Toggle following the user with the given id.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: targetId } = await params;
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be logged in to follow" }, { status: 401 });
  }
  if (userId === targetId) {
    return NextResponse.json({ error: "You cannot follow yourself" }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id: targetId }, select: { id: true } });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: userId, followingId: targetId } },
  });

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } });
  } else {
    await prisma.follow.create({ data: { followerId: userId, followingId: targetId } });
  }

  const count = await prisma.follow.count({ where: { followingId: targetId } });
  return NextResponse.json({ following: !existing, count });
}
