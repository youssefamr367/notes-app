import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getNoteById } from "@/lib/notes";
import NoteEditForm from "./NoteEditForm";

export default async function NotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const note = await getNoteById(user.id, (await params).id);
  if (!note) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/dashboard" className="text-sm hover:underline">
        ← Back to dashboard
      </Link>
      {note.isPublic && (
        <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
          This note is shared publicly.
        </p>
      )}
      <NoteEditForm
        id={note.id}
        initialTitle={note.title}
        initialContent={JSON.parse(note.contentJson)}
      />
    </main>
  );
}
