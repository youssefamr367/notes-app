"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { JSONContent } from "@tiptap/react";
import NoteEditor from "@/components/NoteEditor";
import { createNoteAction, type NewNoteState } from "./actions";

const initialState: NewNoteState = { error: null, title: "" };

const EMPTY_DOC: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };

const field =
  "w-full rounded border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700";

export default function NewNoteForm() {
  const [state, formAction, pending] = useActionState(
    createNoteAction,
    initialState,
  );
  // The editor keeps its own state, so content survives the form reset.
  const [doc, setDoc] = useState<JSONContent>(EMPTY_DOC);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          maxLength={200}
          defaultValue={state.title}
          aria-describedby={state.error ? "form-error" : undefined}
          className={field}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Content</span>
        <NoteEditor initialContent={EMPTY_DOC} onChange={setDoc} />
        <input type="hidden" name="contentJson" value={JSON.stringify(doc)} />
      </div>

      {state.error && (
        <p id="form-error" role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save note"}
        </button>
        <Link href="/dashboard" className="text-sm hover:underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
