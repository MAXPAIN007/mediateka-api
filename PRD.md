# PRD: mediateka-api

## Product

A REST API for a personal list of books, movies, series and games. There is no frontend. The project runs locally only. It is a learning project with fictional data.

## Users

Each user is one person who keeps their own list. Users cannot see each other's items.

## Main features

- Register, log in, log out, and read the current user (`/auth/*`).
- Create, read, update and delete list items (`/media`).
- List items with a `status` filter and pagination.

## Business rules

1. Each user sees and changes only their own items.
2. An item has a type: book, movie, series or game.
3. An item has a status: planned, in progress or completed. The default is planned.
4. A rating is a whole number from 1 to 5.
5. A rating exists only on completed items.

No other business rules or features are required.

## Open questions

The owner did not answer these. Do not assume an answer. Ask before changing behavior that depends on one.

- Should a rating be removable without changing the status? Today it is not.
- Should an item be allowed to leave `completed`? Today it can, and the rating and completion date are cleared.
- Should the user be able to set the completion date? Today the server sets it.
- Should titles be unique per user and type? Today they are not.
- Limits: password length (today minimum 8), items per user, sessions per user.
- Search, sorting, and filters by type or rating. Today only a `status` filter exists.
- Password reset, email confirmation, account deletion.

## Rules taken from the code

Some of these rules are confirmed by the owner: the rating range (1 to 5), a rating only on completed items, and that users see only their own items. The rest describe what the code does now and are not product decisions. Confirm them with the owner before relying on them.

- Becoming `completed` sets `completedAt` to the current time: `src/media/completion-rule.ts:43`.
- A completed item that stays completed keeps `completedAt`, and keeps its rating unless a new one is sent: `src/media/completion-rule.ts:35-41`.
- A status other than `completed` resets rating and `completedAt` to null: `src/media/completion-rule.ts:32`.
- Sending a rating while the resulting status is not `completed` returns 400 "Rating is allowed only for completed items": `src/media/completion-rule.ts:22-31`.
- A new item defaults to status `planned`: `src/media/media.schema.ts:14`.
- Title is trimmed, 1 to 100 characters: `src/media/media.schema.ts:7`.
- Rating must be an integer from 1 to 5: `src/media/media.schema.ts:9`.
- An update needs at least one field: `src/media/media.schema.ts:25-29`.
- Unknown fields in a body are rejected (`z.strictObject`): `src/media/media.schema.ts:11,19`, `src/auth/auth.schema.ts:5,10`.
- The list is paged: `page` default 1 (min 1), `perPage` default 20 (1 to 100): `src/media/media.schema.ts:33-34`.
- The list is sorted newest first, then by id descending: `src/media/media.service.ts:51`.
- An item of another user, or a missing item, gives 404 "Media item not found": `src/media/media.service.ts:66-75`, `:119-125`.
- Every `/media` route requires a logged-in user: `src/media/media.router.ts:14`.
- Email is lowercased and must be valid: `src/auth/auth.schema.ts:3`.
- Password has at least 8 characters on register: `src/auth/auth.schema.ts:7`.
- A duplicate email gives 409 "Email is already taken": `src/auth/auth.service.ts:48-53`.
- Wrong email or wrong password gives the same 401 "Invalid email or password": `src/auth/auth.service.ts:58-68`.
- A session lasts 7 days: `src/auth/auth.service.ts:9`.
- An expired session is deleted when it is looked up, and the request gets 401: `src/auth/auth.service.ts:91-94`.
- The session cookie is `httpOnly`, `sameSite: lax`, and `secure` only in production: `src/middleware/authenticate.ts:12-17`.
