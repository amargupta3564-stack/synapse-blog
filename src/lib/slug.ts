// Convert a title into a URL-friendly slug, and ensure uniqueness against the DB.
import { prisma } from "./prisma";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // remove non-alphanumeric
    .replace(/\s+/g, "-") // spaces -> dashes
    .replace(/-+/g, "-") // collapse dashes
    .replace(/^-+|-+$/g, "") // trim leading/trailing dashes
    .slice(0, 80);
}

export async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || "post";
  let slug = base;
  let n = 1;
  // Append -2, -3 ... until the slug is free.
  while (await prisma.post.findUnique({ where: { slug } })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  return slug;
}
