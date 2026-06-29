import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getSessionUserId } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  if (await getSessionUserId()) redirect(next?.startsWith("/") ? next : "/dashboard");

  return (
    <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-20 sm:px-6">
      <div className="glass animate-fade-up w-full max-w-md rounded-2xl p-8">
        <AuthForm mode="login" next={next} />
      </div>
    </div>
  );
}
