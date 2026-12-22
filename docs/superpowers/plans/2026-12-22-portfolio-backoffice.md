# Portfolio Backoffice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Admin panel for portfolio data with a public read-only REST API.

**Architecture:** One Next.js app running Payload. Collections and one global define the data; Payload supplies the admin UI, auth, drafts and REST. Images go to RustFS through the S3 adapter and are served through the app.

**Tech Stack:** Payload 3.97.0, Next.js 16.4.6, PostgreSQL 17, RustFS, Vitest, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-22-portfolio-backoffice-design.md`

## Global Constraints

- Node >= 26.13.1. All `@payloadcms/*` packages pinned to the same version as `payload`.
- Databases: `portfolio_backoffice` (dev), `portfolio_backoffice_test` (tests). Buckets follow the same names with `-`.
- RustFS data lives in `.data/rustfs`; both ports bind to 127.0.0.1.
- Secrets only in `.env` (gitignored); `.env.example` holds placeholders.
- No commits: the user has not asked for them.

## Review Focus

1. Unpublishing a published item: it disappears from the public API.
2. Current job (no end date): accepted, `endDate` empty in the API.
3. `javascript:` or schemeless links: rejected.
4. More than 10 items: `?limit=0` returns all of them.
5. Two projects with the same slug: the second is rejected.

## Files

| File | Responsibility |
|---|---|
| `src/payload.config.ts` | Wires everything: db, storage, CORS `*`, GraphQL off |
| `src/access.ts` | `publishedOnly` read access |
| `src/fields.ts` | Shared fields: rich text + HTML, date range, URL |
| `src/collections/*.ts` | Users, Media, WorkHistory, Projects, Education, Skills |
| `src/globals/Profile.ts` | Identity |
| `scripts/storage.sh` | Starts RustFS and creates the buckets |
| `tests/api.test.ts` | Public API tests through the real REST handlers |

### Task 1: Running app with images in RustFS

- [ ] Copy the `(payload)` routes and config files from the official blank template; drop its frontend, e2e, GraphQL routes and Docker files. `/` redirects to `/admin`.
- [ ] Write `scripts/storage.sh` and `.env`; create both databases.
- [ ] Test: upload a PNG, assert the object exists in the bucket and `GET /api/media/file/<name>` returns 200 with the same bytes, without login.
- [ ] Implement `Users`, `Media`, `s3Storage`. Run `pnpm test`: PASS.

### Task 2: Data and access rules

Interfaces produced:
- `publishedOnly: Access` returns `true` when logged in, otherwise `{ _status: { equals: 'published' } }`
- `richText(name: string): Field[]` returns the editor field plus `<name>_html`
- `dateRange: Field[]` returns `startDate` (required) and `endDate` (not before `startDate`)
- `url(name: string, required?: boolean): Field` accepts only `http:` and `https:`

- [ ] Write failing tests, all anonymous unless stated:
  - draft project absent from the list, by ID (404), and with `?draft=true`
  - draft edit of a published project: the API still returns the old title, also with `?draft=true`
  - `/versions` is refused
  - email and phone absent by default, each present only when its own option is on
  - POST, PATCH, DELETE on every collection, POST to the profile, and `users/first-register` are refused; `GET /api/users` is refused
  - end date before start date is rejected
  - work history is newest first; the five Review Focus cases
- [ ] Implement the collections and global with the exact fields in the spec. Slugs: `work-history`, `projects`, `education`, `skills`, `media`, `users`; global `profile`.
- [ ] Run `pnpm test`: PASS. Run `pnpm generate:types`, `pnpm generate:importmap`, `tsc --noEmit`, `pnpm build`: no errors.

### Task 3: Check in the browser and document

- [ ] In the admin: create the first account, fill in each section, upload an image, publish, reorder projects, and confirm the API follows.
- [ ] Generate the first database migration for deployment.
- [ ] README: how to run, the API, and the three deployment notes from the spec.
