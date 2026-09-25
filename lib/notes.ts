import { nanoid } from "nanoid";
import { get, query, run } from "@/lib/db";

export type Note = {
  id: string;
  userId: string;
  title: string;
  contentJson: string; // stringified TipTap doc
  isPublic: boolean;
  publicSlug: string | null;
  createdAt: string;
  updatedAt: string;
};

type NoteRow = {
  id: string;
  user_id: string;
  title: string;
  content_json: string;
  is_public: number;
  public_slug: string | null;
  created_at: string;
  updated_at: string;
};

export const EMPTY_DOC = JSON.stringify({
  type: "doc",
  content: [{ type: "paragraph" }],
});

// ISO 8601 UTC, e.g. 2025-01-01T12:00:00.000Z
const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

// Rows written before the ISO default ("YYYY-MM-DD HH:MM:SS", UTC) -> ISO.
const toIso = (ts: string) =>
  ts.includes("T") ? ts : `${ts.replace(" ", "T")}Z`;

function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    contentJson: row.content_json,
    isPublic: row.is_public === 1,
    publicSlug: row.public_slug,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export async function createNote(
  userId: string,
  data: { title?: string; contentJson?: string } = {},
): Promise<Note> {
  const id = nanoid();
  run(
    `INSERT INTO notes (id, user_id, title, content_json, created_at, updated_at) VALUES (?, ?, ?, ?, ${NOW}, ${NOW})`,
    [id, userId, data.title || "Untitled note", data.contentJson ?? EMPTY_DOC],
  );
  return (await getNoteById(userId, id))!;
}

export async function getNoteById(
  userId: string,
  noteId: string,
): Promise<Note | null> {
  const row = get<NoteRow>("SELECT * FROM notes WHERE id = ? AND user_id = ?", [
    noteId,
    userId,
  ]);
  return row ? toNote(row) : null;
}

export async function getNotesByUser(userId: string): Promise<Note[]> {
  return query<NoteRow>(
    "SELECT * FROM notes WHERE user_id = ? ORDER BY updated_at DESC",
    [userId],
  ).map(toNote);
}

export async function updateNote(
  userId: string,
  noteId: string,
  data: Partial<{ title: string; contentJson: string }>,
): Promise<Note | null> {
  const sets: string[] = [];
  const params: string[] = [];
  if (data.title !== undefined) {
    sets.push("title = ?");
    params.push(data.title);
  }
  if (data.contentJson !== undefined) {
    sets.push("content_json = ?");
    params.push(data.contentJson);
  }
  sets.push(`updated_at = ${NOW}`);
  run(`UPDATE notes SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`, [
    ...params,
    noteId,
    userId,
  ]);
  return getNoteById(userId, noteId);
}

export async function deleteNote(userId: string, noteId: string): Promise<void> {
  run("DELETE FROM notes WHERE id = ? AND user_id = ?", [noteId, userId]);
}

export async function setNotePublic(
  userId: string,
  noteId: string,
  isPublic: boolean,
): Promise<Note | null> {
  const note = await getNoteById(userId, noteId);
  if (!note) return null;
  if (isPublic) {
    run(
      `UPDATE notes SET is_public = 1, public_slug = ?, updated_at = ${NOW} WHERE id = ? AND user_id = ?`,
      [note.publicSlug ?? nanoid(21), noteId, userId],
    );
  } else {
    run(
      `UPDATE notes SET is_public = 0, public_slug = NULL, updated_at = ${NOW} WHERE id = ? AND user_id = ?`,
      [noteId, userId],
    );
  }
  return getNoteById(userId, noteId);
}

export async function getNoteByPublicSlug(slug: string): Promise<Note | null> {
  const row = get<NoteRow>(
    "SELECT * FROM notes WHERE public_slug = ? AND is_public = 1",
    [slug],
  );
  return row ? toNote(row) : null;
}
