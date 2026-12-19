# Spec: API documentation

## Goal

Describe the API as an OpenAPI document and serve it with a Swagger UI page. A reader can learn every endpoint and try it, without reading the code.

The document lives in `docs/openapi.yaml`. When an endpoint changes, its description changes in the same commit as the code.

## Behavior: done when

### Serving

- `GET /docs` shows Swagger UI. It may redirect to `/docs/` with 301, and `/docs/` then returns 200.
- `GET /openapi.yaml` returns the OpenAPI document.
- Both respond without login, in every `NODE_ENV`.
- Swagger UI works on whatever port the app runs on.
- Auth rules of the existing endpoints stay as they are.

### Content

- The document is a valid OpenAPI document, not only valid YAML.
- It describes all 9 existing endpoints:
  - `/auth`: `register`, `login`, `logout`, `me`.
  - `/media`: list, create, read by id, update (`PATCH`), delete.
- It describes the actual behavior of the API today. It does not mark rules as unconfirmed by the owner.
- Each endpoint lists its parameters and request fields, with their constraints and defaults.
- Each endpoint lists its success responses.
- Each endpoint lists the errors it really returns today. An error that the endpoint cannot return is not listed.
- The document describes these rules:
  - A rating exists only on completed items.
  - `completedAt` is set by the server when an item becomes `completed`.
  - Leaving `completed` clears the rating and `completedAt`.
- The document describes session cookie auth, and which endpoints need it.
- Shared error responses are documented only where they can happen:
  - Errors from request body handling are documented for the endpoints that accept a body: `register`, `login`, `POST /media`, `PATCH /media/{id}`. They are 400 for malformed JSON, 413 for a body over 100 KB, and 415 for an unsupported `Content-Encoding`.
  - 500 `Internal server error` is documented for every endpoint.
- The text of the `message` for malformed JSON can depend on the Node.js version. The document does not promise this text.
- `POST /auth/logout` documents 204 as its success response. 204 is a success even without a session, so 401 is not documented. Shared errors are documented for it only if they can really happen.
- Text in the document is in English.

### Try it in Swagger UI

- The example body of `POST /auth/login` holds the demo user: `demo@example.com` / `password123`.
- After a successful login in Swagger UI, the browser holds the session cookie. Authorized requests, such as `GET /media`, work with no manual cookie entry.
- There is no Authorize button.
- The document says the demo user exists after `npm run db:reset`.

### Project rule

- When an endpoint changes, `docs/openapi.yaml` changes together with the code. The Docs section of `CLAUDE.md` states this rule.

### Checks

Verified by hand, not by automated tests:

- The OpenAPI document validates against the OpenAPI specification.
- `GET /openapi.yaml` and `GET /docs/` return 200 on a running server with no cookie. `GET /docs` returns 301 to `/docs/`.
- In a browser: log in as the demo user in Swagger UI, then run `GET /media` and get 200.

## Edge cases

- Demo user missing (database not seeded): login from Swagger UI returns 401. The document tells the reader to run `npm run db:reset`.
- `POST /auth/logout` with no session: 204.
- Request without a session cookie to a `/media` endpoint: 401, as today.
- Malformed JSON body: 400 with `errors.body`, as today.
- App runs on a port other than 3000: Swagger UI still works.

## Out of scope

- Future features and the open questions of `PRD.md`.
- Sorting and filtering by type (separate tasks in `ROADMAP.md`).
- Automated tests, including a check that the document matches the code.
- Documenting `404 Route not found` for unknown routes.
- New users, new auth mechanisms, an Authorize button.
- Changes to the behavior of any existing endpoint.

## Open questions

None about product behavior. Technical choices (OpenAPI version, validation tool, dependencies) belong to the implementation plan.
