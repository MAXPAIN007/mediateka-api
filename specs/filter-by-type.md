# Spec: filter the list by type

## Goal

A user can narrow their list of items to one or more types. `GET /media` accepts an optional `type` query parameter. Without it, no type filtering is applied.

## Behavior: done when

### The `type` parameter

- `type` is optional.
- Allowed values are `book`, `movie`, `series` and `game` (PRD rule 2).
- Values are case sensitive. `Book` is invalid.
- `type` takes one or more values by repeating the parameter, for example `type=movie&type=series`.

### Matching

- Between the selected types the logic is OR: an item matches if its type is any of the selected values.
- Between `type` and `status` the logic is AND: an item must match both filters.
- Repeating the same value is not an error. It does not duplicate items in the result.
- Without `type`, the list has no type filtering.

### Invalid request

- If at least one `type` value is invalid or empty, the response is 400.
- One invalid value among valid ones still gives 400.
- A comma-separated value, such as `type=book,movie`, is invalid and gives 400.
- A value with a space before or after it, such as `type= book`, is invalid and gives 400.
- The 400 response uses the existing validation error format, like an invalid `status`, `page` or `perPage`.
- The array syntax `type[]=book` has no rule of its own. It gets the same treatment as any other unknown query parameter today.

### Order of processing

1. Select the items of the current user.
2. Apply all filters.
3. Sort the filtered items.
4. Paginate the sorted list.

### Pagination fields and response

- `totalItems` and `totalPages` count only the items that match all applied filters, before pagination.
- The response format does not change. Each item already carries its `type`.

### Unchanged

- A user sees only their own items, with or without the filter (PRD rule 1).
- The behavior of `status`, `sort` and pagination.
- The rules for `type` when an item is created or updated.

## Edge cases

- No item matches: 200 with `items: []`, `totalItems: 0`, `totalPages: 0`. This is not an error.
- A page beyond the last page: 200 with an empty `items`, no error. `totalItems` and `totalPages` keep their real values for the filtered list.
- Many `type` values in one request: there is no extra limit. Existing system limits stay as they are.
- All four types selected: the same items as without `type`.
- `type` together with `status`: only items that match both.
- `type` together with `sort`: the filtered items are sorted, then paginated.
- The same value repeated, for example `type=book&type=book`: the result is the same as `type=book`.
- Another user's items never appear and never change the counts.

## Out of scope

- Search by title.
- Filter by rating.
- Sorting by type or by other fields.
- Counts per type and any new field in the response.
- Any change to the rules for `type` on create and update.
- Any change to the behavior of `status`, `sort` and pagination.
- Any change to `PRD.md`.
- A limit on the number of `type` values.

## Open questions

None.
