import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PostEditor } from "@/components/PostEditor";
import { getSessionUserId } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Write a new post",
  robots: { index: false, follow: false },
};

export default async function WritePage() {
  if (!(await getSessionUserId())) redirect("/login?next=/write");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="animate-fade-up mb-8">
        <h1 className="text-sm font-semibold uppercase tracking-wide text-brand-300">
          New article
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Write below, then hit <strong>Publish</strong> — your post goes live on the
          homepage and your profile instantly. Save as draft to finish later.
        </p>
      </div>
      <PostEditor />
    </div>
  );
}
