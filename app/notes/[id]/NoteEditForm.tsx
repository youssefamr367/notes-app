"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { JSONContent } from "@tiptap/react";
import NoteEditor from "@/components/NoteEditor";

type Status = "idle" | "saving" | "saved" | "error";

export default function NoteEditForm({
  id,
  initialTitle,
  initialContent,
}: {
  id: string;
  initialTitle: string;
  initialContent: JSONContent;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [doc, setDoc] = useState<JSONContent>(initialContent);
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, contentJson: doc }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("saved");
      router.refresh();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          type="text"
          required
          maxLength={200}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setStatus("idle");
          }}
          className="w-full rounded border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Content</span>
        <NoteEditor
          initialContent={initialContent}
          onChange={(json) => {
            setDoc(json);
            setStatus("idle");
          }}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === "saving"}
          className="rounded bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50"
        >
          {status === "saving" ? "Saving…" : "Save"}
        </button>
        <p role="status" className="text-sm">
          {status === "saved" && "Saved"}
          {status === "error" && (
            <span className="text-red-600">Could not save. Try again.</span>
          )}
        </p>
      </div>
    </form>
  );
}
