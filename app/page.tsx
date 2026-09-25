import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-2xl flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight">Notes</h1>
      <p className="text-lg text-neutral-600 dark:text-neutral-400">
        Write rich-text notes with formatting and code, and share any note with
        a public link.
      </p>
      <Link
        href={user ? "/dashboard" : "/auth"}
        className="rounded bg-foreground px-5 py-2.5 text-sm font-medium text-background"
      >
        {user ? "Go to dashboard" : "Log in / Sign up"}
      </Link>
    </main>
  );
}
