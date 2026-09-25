import { z } from "zod";

/** Max size of a serialized TipTap document (bytes of JSON). */
export const MAX_CONTENT_BYTES = 500_000;

const titleSchema = z.string().trim().min(1).max(200);

/** TipTap document: `{ type: "doc", content: [...] }`, size-capped. */
const contentJsonSchema = z
  .object({ type: z.literal("doc"), content: z.array(z.unknown()).optional() })
  .catchall(z.unknown())
  .refine((doc) => JSON.stringify(doc).length <= MAX_CONTENT_BYTES, {
    message: `Content exceeds ${MAX_CONTENT_BYTES} bytes`,
  });

export const createNoteSchema = z.object({
  title: titleSchema.optional(),
  contentJson: contentJsonSchema.optional(),
});

export const updateNoteSchema = createNoteSchema;

/** "New note" form: title + stringified TipTap doc from the hidden input. */
export const newNoteFormSchema = z.object({
  title: titleSchema,
  contentJson: z
    .string()
    .transform((value, ctx) => {
      try {
        return JSON.parse(value) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Invalid note content" });
        return z.NEVER;
      }
    })
    .pipe(contentJsonSchema),
});
