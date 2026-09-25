import { NextResponse } from "next/server";
import type { Note } from "@/lib/notes";

export const unauthorized = () =>
  NextResponse.json({ error: "Unauthorized" }, { status: 401 });

export const notFound = () =>
  NextResponse.json({ error: "Note not found" }, { status: 404 });

export const badRequest = (details?: unknown) =>
  NextResponse.json({ error: "Invalid request body", details }, { status: 400 });

export const serverError = (err: unknown) => {
  console.error(err);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
};

/** Full note with `contentJson` parsed into an object. */
export function serializeNote(note: Note) {
  return { ...note, contentJson: JSON.parse(note.contentJson) };
}

/**
 * Read an optional JSON body: `{}` if the body is empty, `undefined` if it is
 * present but not valid JSON.
 */
export async function readOptionalJson(req: Request): Promise<unknown> {
  const text = await req.text();
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Read the request body as JSON, or `undefined` if it is missing/invalid. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return undefined;
  }
}
