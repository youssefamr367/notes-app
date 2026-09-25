import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteNote, getNoteById, updateNote } from "@/lib/notes";
import { updateNoteSchema } from "@/lib/schemas";
import {
  badRequest,
  notFound,
  readJson,
  serializeNote,
  serverError,
  unauthorized,
} from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const note = await getNoteById(user.id, (await params).id);
    return note ? NextResponse.json(serializeNote(note)) : notFound();
  } catch (err) {
    return serverError(err);
  }
}

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const parsed = updateNoteSchema.safeParse(await readJson(req));
    if (!parsed.success) return badRequest(parsed.error.issues);
    const { title, contentJson } = parsed.data;
    const note = await updateNote(user.id, (await params).id, {
      title,
      contentJson: contentJson && JSON.stringify(contentJson),
    });
    return note ? NextResponse.json(serializeNote(note)) : notFound();
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const { id } = await params;
    if (!(await getNoteById(user.id, id))) return notFound();
    await deleteNote(user.id, id);
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}
