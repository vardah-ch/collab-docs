# Collab Docs

A lightweight collaborative document editor. Create and edit rich-text documents in the browser, import a file as a new document, and share documents with other users as editor or viewer.

Built with Next.js (App Router), TipTap, and Postgres.

**Live app:** https://collab-docs-phi.vercel.app (use the demo accounts below, no sign-up needed)

## What works

- **Create, rename, edit, save, reopen** documents. Changes autosave about 0.7 seconds after you stop typing.
- **Rich text:** bold, italic, underline, headings (H1, H2), bulleted and numbered lists.
- **File upload:** `.txt`, `.md` and `.docx` files (max 5 MB) become a new editable document. Other types are rejected with a clear message.
- **Sharing:** the owner shares by email as **Can edit** or **Can view**, and can change or remove access. The dashboard separates **Owned by me** from **Shared with me**, with a role badge. Viewers get a read-only editor.
- **Persistence:** documents and shares live in Postgres. HTML formatting is stored as-is and sanitized on the server.
- **Validation and errors:** typed errors from the API (401, 403, 404, 400, 413), inline messages in the UI, and a visible "Not saved" state if a save fails.

## Demo accounts

Sign-in is mocked on purpose. Pick one of three seeded users on the login page:

| Name | Email |
|---|---|
| Ana Reyes | ana@example.com |
| Ben Carter | ben@example.com |
| Cara Singh | cara@example.com |

To try sharing: sign in as Ana, create a document, share it with `ben@example.com`, click **Switch user**, sign in as Ben, and open it from **Shared with me**.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no configuration the app uses an embedded Postgres (PGlite) stored in `.data/`, so nothing else needs to be installed. Delete `.data/` to reset.

To use a hosted Postgres instead, copy `.env.example` to `.env.local` and set `DATABASE_URL`. Tables and the three demo users are created automatically on first start.

### Tests

```bash
npm test
```

Covers the access rules (owner, editor, viewer, no access) and file import (txt, md, sanitizing, rejection of bad files).

### Production build

```bash
npm run build
npm start
```

## Deployment

Deployed on Vercel at https://collab-docs-phi.vercel.app with a Neon Postgres database. To deploy your own copy: import the repo in Vercel, add `DATABASE_URL` as an environment variable, and deploy.

## Scope decisions

Deliberately left out to keep the core solid: real authentication, live multi-user cursors, comments, version history, export, and `.docx` images and complex tables (text, headings and lists are imported). See `ARCHITECTURE.md` for the reasoning and what comes next.
