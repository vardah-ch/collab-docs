# Architecture note

## What I prioritized

The brief asks for a full slice (editing, upload, sharing, persistence, deployment, tests) in a few hours. I put the effort into three things that decide whether the product feels real: a usable editor with reliable autosave, access rules enforced on the server for every request, and a build that reviewers can open and test without setup. I cut everything else.

## Stack and why

- **Next.js (App Router)**: one deployable unit for the UI and the API routes, easy to host on Vercel.
- **TipTap**: a maintained rich-text editor on top of ProseMirror. It gives bold, italic, underline, headings and lists without writing an editor from scratch, and it outputs clean HTML.
- **Postgres**: documents, users and shares are relational, so Postgres fits. In production the app uses `pg` against Neon. With no `DATABASE_URL` it falls back to PGlite (Postgres compiled to WebAssembly, stored in `.data/`). Local setup is therefore zero-config, and the SQL is identical in both modes. I did not choose SQLite because serverless hosting has no persistent disk.
- **No ORM**: the schema is three tables and about ten queries, so plain parameterized SQL in `lib/docs.ts` is easier to read and review.

## Data model

- `users(id, email, name)`: three seeded demo users.
- `documents(id, owner_id, title, content, created_at, updated_at)`: `content` is sanitized HTML from the editor.
- `shares(document_id, user_id, role)`: primary key on the pair, `role` is `editor` or `viewer`, rows are deleted with the document.

## Access control

All rules live in one small pure module, `lib/permissions.ts`:

| Role | View | Edit and rename | Share | Delete |
|---|---|---|---|---|
| owner | yes | yes | yes | yes |
| editor | yes | yes | no | no |
| viewer | yes | no | no | no |

Every API route loads the document with the caller's role and checks it before doing anything. The UI hides controls the user cannot use, but it is never the only protection. This module is the most heavily tested part.

Auth is mocked: a signed-in user is an `httpOnly` cookie holding a seeded user id. That keeps the sharing logic honest without spending the time budget on a login system.

## Saving

The editor queues changes and sends one `PATCH` after 700 ms of inactivity. The UI shows Saving, Saved, or Not saved. On failure the pending changes stay in memory and the next edit retries them. The last write wins; there is no merge.

## Upload

`lib/convert.ts` converts `.txt` (paragraphs), `.md` (via `marked`) and `.docx` (via `mammoth`) to HTML, then sanitizes it. Type and size are checked before parsing. The result is saved as a new document owned by the uploader.

## Security

HTML from users, uploads and the editor passes through `sanitize-html` with an allow-list of tags before it is stored, so a crafted request cannot store scripts. All SQL is parameterized.

## Trade-offs and known limits

- Last-write-wins means two people editing the same document at the same time can overwrite each other. This is the main limit of the current design.
- Mock auth is not safe for real use.
- Sharing targets existing users by email; there are no invitations for unknown addresses.
- `.docx` import keeps text, headings, lists and basic emphasis, not images or complex tables.

## What I would build next with 2 to 4 more hours

1. Real-time collaboration with Yjs and TipTap's collaboration extension, plus presence indicators. This fixes the overwrite problem.
2. Version history (store snapshots on save) with restore.
3. Real authentication (email magic links) and invitations for people without an account.
4. Export to Markdown and PDF.
5. End-to-end browser tests for the share flow.
