"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createNote } from "@/lib/notes";
import { newNoteFormSchema } from "@/lib/schemas";

export type NewNoteState = {
  error: string | null;
  /** Submitted title, echoed back so the form can refill after React resets it. */
  title: string;
};

export async function createNoteAction(
  _prevState: NewNoteState,
  formData: FormData,
): Promise<NewNoteState> {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const title = String(formData.get("title") ?? "");
  const parsed = newNoteFormSchema.safeParse({
    title,
    contentJson: formData.get("contentJson"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input", title };
  }

  await createNote(user.id, {
    title: parsed.data.title,
    contentJson: JSON.stringify(parsed.data.contentJson),
  });

  redirect("/dashboard");
}
