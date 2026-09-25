import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import SessionGuard from "@/components/SessionGuard";
import SignOutButton from "@/components/SignOutButton";

export default async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-6"
          >
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
            <path d="M14 3v5h5M9 13h6M9 17h6" />
          </svg>
          Notes
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <SessionGuard />
              <Link href="/dashboard" className="hover:underline">
                Dashboard
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link href="/auth" className="hover:underline">
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
