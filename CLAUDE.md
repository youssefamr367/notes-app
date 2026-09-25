# CLAUDE.md

We are building the app decribed in `SPEC.MD`. read it for general architecture tsks or to double-check database structure, tech stack or application architecture.

keep your repalys extremely concise, to the point and focused on the task at hand and convey key information. NO EXTRA INFORMATION, Unnecessary fluff, no long code snippets.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Whenever working with any third party libary or something yo MUST look up the offfical documentationto ensure the FocExplorere subgent for efficient documantation lookup

## Project state

This is an early-stage Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4 project. Currently only the `create-next-app` scaffold exists (`app/layout.tsx`, `app/page.tsx` "Hello World"). `SPEC.MD` is the source of truth for what is being built: a note-taking app with better-auth authentication, TipTap rich-text notes, and public sharing. Read it before implementing features. Dependencies for the spec (`better-auth`, `@tiptap/*`, `zod`) are already in `package.json` but not yet used.

## Commands

- `npm run dev` — start the dev server (http://localhost:3000)
- `npm run build` / `npm run start` — production build / serve
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`, `eslint-config-next`)
- No test runner is configured.

The spec calls for Bun as the runtime and package manager (`bun.lock` is tracked; `bun dev` also works), but a `package-lock.json` is also present untracked — avoid mixing lockfiles.

## Architecture (per SPEC.MD)

- **Layers:** Server components for data fetching; client components for the TipTap editor/interactive UI; Route Handlers at `app/api/notes/...` for JSON APIs; a raw-SQL data access layer.
- **Database:** single SQLite file (`data/app.db`) via Bun's built-in SQLite client (`bun:sqlite`), raw SQL, no ORM. Planned modules: `lib/db.ts` (singleton `getDb()` plus `query`/`get`/`run` helpers) and `lib/notes.ts` (repository functions: create/get/list/update/delete, `setNotePublic`, `getNoteByPublicSlug`).
- **Auth:** better-auth manages its own tables (`user`, `session`, `account`, `verification`); the app owns the `notes` table (`content_json` stores stringified TipTap JSON; `is_public` + unique `public_slug`).
- **Access control:** every note query must be scoped by `user_id = ?`; only `/p/{slug}` public reads are unauthenticated and read-only. Other `/api/notes` handlers return 401 when unauthenticated and 404 for notes not owned by the user.
- **API surface:** `GET/POST /api/notes`, `GET/PUT/DELETE /api/notes/:id`, `POST /api/notes/:id/share` (toggles public slug). Public page at `/p/{slug}`.

## Conventions

- Path alias `@/*` maps to the project root (e.g. `@/lib/db`).
- TypeScript is `strict`; validate request bodies with `zod`.
- `.claude/setting.json` is present but empty of meaningful config (note the filename lacks the "s", so Claude Code will not read it as `settings.json`).
