# Notes

**Live demo:** https://notes-app-demo-taupe.vercel.app

A minimal, secure note-taking web app. Sign up, write rich-text notes with a TipTap editor, and share any note through a public read-only link.

## Features

- **Authentication** — email + password sign up / log in / log out via [better-auth](https://www.better-auth.com)
- **Rich-text editor** — [TipTap](https://tiptap.dev) with bold, italic, H1–H3, bullet lists, inline code, code blocks and horizontal rules
- **Notes CRUD** — create, list, edit and delete your own notes
- **Public sharing** — toggle a note public to get an unguessable `/p/{slug}` URL; toggle it off and the link returns 404
- **Private by default** — every note query is scoped to the signed-in user; only public slugs are readable anonymously

## Tech stack

| Layer     | Choice                                              |
| --------- | --------------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19, TypeScript       |
| Styling   | Tailwind CSS v4 + `@tailwindcss/typography`         |
| Runtime   | Node.js 20+                                         |
| Database  | PostgreSQL (Neon) via `pg`, raw SQL (no ORM)        |
| Auth      | better-auth                                         |
| Editor    | TipTap 3                                            |
| Validation| Zod                                                 |

## Getting started

Requires Node.js 20+ and a PostgreSQL database (a free [Neon](https://neon.tech) project works).

```bash
npm install
cp .env.example .env.local   # fill in BETTER_AUTH_SECRET and DATABASE_URL
npm run db:migrate           # creates the tables from db/schema.sql
npm run dev
```

Open <http://localhost:3000>.

### Environment variables

| Variable             | Description                                                     |
| -------------------- | --------------------------------------------------------------- |
| `DATABASE_URL`       | PostgreSQL connection string                                    |
| `BETTER_AUTH_SECRET` | Long random string, e.g. `openssl rand -base64 32`              |
| `BETTER_AUTH_URL`    | Public origin of the app, e.g. `http://localhost:3000`          |
| `FORCE_HTTPS`        | Set to `1` only when served over HTTPS (adds CSP upgrade rule)  |

### Scripts

- `npm run dev` — development server
- `npm run build` / `npm run start` — production build / serve
- `npm run db:migrate` — apply `db/schema.sql`
- `npm run lint` — ESLint

## Routes

| Route             | Access        | Purpose                        |
| ----------------- | ------------- | ------------------------------ |
| `/`               | public        | Landing page                   |
| `/auth`           | public        | Sign in / sign up              |
| `/dashboard`      | authenticated | List and create notes          |
| `/notes/[id]`     | authenticated | Edit, share or delete a note   |
| `/p/[slug]`       | public        | Read-only shared note          |

### API

| Endpoint                     | Description                          |
| ---------------------------- | ------------------------------------ |
| `GET/POST /api/notes`        | List / create notes                  |
| `GET/PUT/DELETE /api/notes/:id` | Read / update / delete a note     |
| `POST /api/notes/:id/share`  | Enable or disable public sharing     |

Unauthenticated calls return `401`; notes not owned by the caller return `404`.

## Security

- Per-user scoping (`user_id = ?`) on every note query
- Request bodies validated with Zod
- Content stored as TipTap JSON and rendered through TipTap — no raw HTML injection
- Strict security headers and Content-Security-Policy configured in `next.config.ts`
- Session-cookie gate for `/dashboard` and `/notes/*` in `proxy.ts`, with server-side session checks on every page and handler

## Project structure

```
app/          Routes, pages and API route handlers
components/   Header, TipTap editor, session and sign-out helpers
lib/          DB access, note repository, auth setup, Zod schemas
proxy.ts      Auth redirect for protected routes
SPEC.MD       Full technical specification
```

See [`SPEC.MD`](./SPEC.MD) for the complete architecture and data model.
