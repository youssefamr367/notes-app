import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createNote, getNotesByUser } from "@/lib/notes";
import { createNoteSchema } from "@/lib/schemas";
import {
  badRequest,
  readOptionalJson,
  serializeNote,
  serverError,
  unauthorized,
} from "@/lib/api";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const notes = await getNotesByUser(user.id);
    return NextResponse.json(
      notes.map(({ id, title, isPublic, updatedAt }) => ({
        id,
        title,
        isPublic,
        updatedAt,
      })),
    );
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await readOptionalJson(req);
    if (body === undefined) return badRequest();
    const parsed = createNoteSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.issues);
    const { title, contentJson } = parsed.data;
    const note = await createNote(user.id, {
      title,
      contentJson: contentJson && JSON.stringify(contentJson),
    });
    return NextResponse.json(serializeNote(note), { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
