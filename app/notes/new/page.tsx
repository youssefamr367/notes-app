import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import NewNoteForm from "./NewNoteForm";

export default async function NewNotePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">New note</h1>
      <NewNoteForm />
    </main>
  );
}
