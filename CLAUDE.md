# mediateka-api

REST API for a personal list of books, movies, series and games. Express 5, Zod 4, Prisma 7 on SQLite, TypeScript run directly by Node 24 (no build step).

## Docs

- `PRD.md`: read before changing behavior, adding a feature, or deciding what the product should do. It holds the business rules and the open questions.
- `ROADMAP.md`: read when you choose the next task or need to know what is planned.
- `docs/openapi.yaml`: when you add, remove or change an endpoint, update it in the same change as the code.
- `specs/`: read `specs/<feature>.md` before you build or change that feature.

## Reuse before writing new code

- Validate with Zod 4 only. Extend the existing schemas instead of adding new ones:
  - `src/media/media.schema.ts`: `titleSchema` (not exported), `ratingSchema`, `mediaTypeSchema`, `mediaStatusSchema`, `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`, `mediaIdParamsSchema`.
  - `src/auth/auth.schema.ts`: `registerSchema`, `loginSchema` (`emailSchema` is not exported).
- Wire a route as `router -> validate({ body | query | params }) -> controller -> service -> prisma`. `validate` is `src/middleware/validate.ts`.
- Business rule for status, rating and `completedAt`: call `applyCompletionRule` in `src/media/completion-rule.ts`. Do not re-implement it in a service or controller.
- Current user in a controller: `getAuthUser(res)` from `src/middleware/authenticate.ts`. Session cookie helpers live in the same file.
- Errors: throw `createError(status, message)` (http-errors). Throw a `ZodError` for a rule violation tied to a field. `src/middleware/error-handler.ts` formats both; do not write `res.status(...).json(...)` for errors.
- Token hashing: `hashToken` in `src/helpers/hash-token.ts`.
- Config: read `env` from `src/config/env.ts`, never `process.env`. A new variable goes into the Zod schema there and into `.env.example`.
- Database: import `prisma` from `src/db/prisma.ts`. Enums and types come from `generated/prisma/` (see Traps).
- Follow the existing style: kebab-case files with `.router`, `.controller`, `.service`, `.schema` suffixes; named exports; `import * as xService`; `import type` for types.

## Checks

Each command below ran successfully and read-only on 2026-12-19.

- `npm run lint`: ESLint (type-checked rules).
- `npm run typecheck`: `tsc`, no emit.
- `npm run format:check`: Prettier. `npm run format` rewrites files.

`npm test` (Vitest) is not listed on purpose. Its global setup deletes `test.db` and runs `prisma migrate deploy` (`vitest.global-setup.ts:6-11`), so it was not run when this file was written. Run it yourself when a task needs it, and tell the user.

## Traps

- Every import of a local file ends in `.ts` (`erasableSyntaxOnly`, `rewriteRelativeImportExtensions` in `tsconfig.json`). No enums, namespaces or parameter properties.
- `generated/prisma/` is gitignored. After a fresh clone or a schema change, `npm run setup` regenerates it. Without it, lint, typecheck and tests fail on missing imports.
- Express 5 makes `req.query` read-only. `validate` writes parsed query and params to `res.locals.query` and `res.locals.params` (`src/middleware/validate.ts:15-20`). Controllers read them there, typed through `Response<unknown, QueryLocals>` (`src/media/media.controller.ts:11-12`). Parsed body goes back to `req.body`.
- Every media query is scoped by `userId`. Another user's item must give 404, not 403 (`src/media/media.service.ts:66-75`). New queries keep the same scope.
- `src/media/media.service.ts` returns an explicit `mediaSelect` shape. Add new fields there, or they will not reach the response (`:13-22`).
- `updateMediaSchema` has no `null` for `rating`. A rating clears only when the status leaves `completed`.
- `npm run db:reset` and `npm run setup` change files or the database. Run them only when the task needs it.
- `.env` holds local config. Read `.env.example` to see which variables exist.
- There is no `start` or `build` script. `npm run dev` needs `.env` (`node --watch --env-file=.env`).
