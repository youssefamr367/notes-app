import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { setNotePublic } from "@/lib/notes";
import {
  badRequest,
  notFound,
  readJson,
  serverError,
  unauthorized,
} from "@/lib/api";

const shareSchema = z.object({ isPublic: z.boolean() });

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const parsed = shareSchema.safeParse(await readJson(req));
    if (!parsed.success) return badRequest(parsed.error.issues);
    const note = await setNotePublic(
      user.id,
      (await params).id,
      parsed.data.isPublic,
    );
    if (!note) return notFound();
    return NextResponse.json({
      id: note.id,
      isPublic: note.isPublic,
      publicSlug: note.publicSlug,
    });
  } catch (err) {
    return serverError(err);
  }
}
