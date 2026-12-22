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
  is_public: boolean;
  public_slug: string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

export const EMPTY_DOC = JSON.stringify({
  type: "doc",
  content: [{ type: "paragraph" }],
});

const toIso = (ts: Date | string) => new Date(ts).toISOString();

function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    contentJson: row.content_json,
    isPublic: row.is_public,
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
  await run(
    "INSERT INTO notes (id, user_id, title, content_json) VALUES ($1, $2, $3, $4)",
    [id, userId, data.title || "Untitled note", data.contentJson ?? EMPTY_DOC],
  );
  return (await getNoteById(userId, id))!;
}

export async function getNoteById(
  userId: string,
  noteId: string,
): Promise<Note | null> {
  const row = await get<NoteRow>(
    "SELECT * FROM notes WHERE id = $1 AND user_id = $2",
    [noteId, userId],
  );
  return row ? toNote(row) : null;
}

export async function getNotesByUser(userId: string): Promise<Note[]> {
  const rows = await query<NoteRow>(
    "SELECT * FROM notes WHERE user_id = $1 ORDER BY updated_at DESC",
    [userId],
  );
  return rows.map(toNote);
}

export async function updateNote(
  userId: string,
  noteId: string,
  data: Partial<{ title: string; contentJson: string }>,
): Promise<Note | null> {
  const sets: string[] = [];
  const params: string[] = [];
  if (data.title !== undefined) {
    params.push(data.title);
    sets.push(`title = $${params.length}`);
  }
  if (data.contentJson !== undefined) {
    params.push(data.contentJson);
    sets.push(`content_json = $${params.length}`);
  }
  sets.push("updated_at = now()");
  await run(
    `UPDATE notes SET ${sets.join(", ")} WHERE id = $${params.length + 1} AND user_id = $${params.length + 2}`,
    [...params, noteId, userId],
  );
  return getNoteById(userId, noteId);
}

export async function deleteNote(userId: string, noteId: string): Promise<void> {
  await run("DELETE FROM notes WHERE id = $1 AND user_id = $2", [
    noteId,
    userId,
  ]);
}

export async function setNotePublic(
  userId: string,
  noteId: string,
  isPublic: boolean,
): Promise<Note | null> {
  const note = await getNoteById(userId, noteId);
  if (!note) return null;
  if (isPublic) {
    await run(
      "UPDATE notes SET is_public = TRUE, public_slug = $1, updated_at = now() WHERE id = $2 AND user_id = $3",
      [note.publicSlug ?? nanoid(21), noteId, userId],
    );
  } else {
    await run(
      "UPDATE notes SET is_public = FALSE, public_slug = NULL, updated_at = now() WHERE id = $1 AND user_id = $2",
      [noteId, userId],
    );
  }
  return getNoteById(userId, noteId);
}

export async function getNoteByPublicSlug(slug: string): Promise<Note | null> {
  const row = await get<NoteRow>(
    "SELECT * FROM notes WHERE public_slug = $1 AND is_public = TRUE",
    [slug],
  );
  return row ? toNote(row) : null;
}
