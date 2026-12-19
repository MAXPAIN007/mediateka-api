# Spec: sort the list by rating

## Goal

A user can sort their list of items by rating. `GET /media` accepts an optional `sort` query parameter. Without it, the list keeps its current order.

## Behavior: done when

### Opt-in

- `GET /media` without `sort` returns the list in the current order: newest first (`createdAt` descending), then `id` descending.
- `GET /media` with a valid `sort` returns the list sorted by rating.

### The `sort` parameter

- `sort` is optional.
- Allowed values are `rating_asc` and `rating_desc`.
- `rating_asc`: lowest rating first.
- `rating_desc`: highest rating first.
- Values are case sensitive. `Rating_Asc` is invalid.

### Items without a rating

- Items without a rating are always last, in both directions.
- Only completed items have a rating (PRD rule 5). Planned and in progress items have none.

### Ties

- Items with the same rating keep the current order: newest first (`createdAt` descending), then `id` descending.
- This applies to items without a rating too.
- The same request always returns the same order, so pages do not repeat or skip items.

### Filter and pagination

- Sorting works with any `status` filter, or with none.
- Sorting applies to the whole filtered list, before pagination. Page 2 continues where page 1 ended.
- The pagination fields and the response format are the same as without sorting.

### Invalid request

- A `sort` value that is empty, unknown, or in the wrong case gives 400.
- A `sort` parameter sent more than once gives 400.
- The 400 response uses the existing validation error format, like an invalid `status`, `page` or `perPage`.

### Unchanged

- A user sees only their own items, with or without sorting.
- Rating rules stay as they are: range 1 to 5, only on completed items, cleared when the item leaves `completed`.

## Edge cases

- No item has a rating, for example `status=planned` with sorting: the order is the current order, with no error.
- Some items have a rating and some do not: rated items first, in the chosen direction, then unrated items in the current order.
- All items have the same rating: the current order.
- Empty list: an empty page, with no error.
- Page beyond the last page: the same result as without sorting.
- Another user's items never appear and never change the order.

## Out of scope

- Filter by type (separate task in `ROADMAP.md`).
- Sorting by other fields: title, creation date, completion date.
- Filter by rating.
- Search.
- Any change to the rating rules or to when a rating is cleared.

## Open questions

None.
