import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getNotesByUser } from "@/lib/notes";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const notes = await getNotesByUser(user.id);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Link
          href="/notes/new"
          className="rounded bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Add new note
        </Link>
      </div>

      {notes.length === 0 ? (
        <p className="mt-8 text-sm text-neutral-600 dark:text-neutral-400">
          You have no notes yet.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-neutral-200 rounded border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {notes.map((note) => (
            <li
              key={note.id}
              className="flex items-center justify-between gap-4 px-4 py-3"
            >
              <Link
                href={`/notes/${note.id}`}
                className="truncate font-medium hover:underline"
              >
                {note.title}
              </Link>
              <div className="flex shrink-0 items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
                {note.isPublic && (
                  <span className="rounded border border-neutral-300 px-1.5 py-0.5 text-xs dark:border-neutral-700">
                    Shared
                  </span>
                )}
                <time dateTime={note.updatedAt}>
                  {dateFormat.format(new Date(note.updatedAt))}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
