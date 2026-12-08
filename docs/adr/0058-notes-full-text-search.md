# 0058. Notes full-text search: simple config, prefix match per word, and one raw SQL exception

- **Status:** Accepted

## Context

A person needs to find a note by a word in its title or text ([OG-226](https://linear.app/offgridos/issue/OG-226)). The notes list is filtered on every keystroke in a later issue, so a match must work while a word is still being typed. Notes are written in any language, so stemming and stop words would break non-English text. The search must see only the notes the caller can see ([ADR 0053](0053-notes-module.md) section 1 and section 4), and it must combine with the list filters of [ADR 0053](0053-notes-module.md).

Prisma cannot express a `to_tsvector('simple', ...)` filter. Its `search` preview feature builds a tsvector without a config, which does not use an expression index in the `simple` config and gives no ranking. A generated `tsvector` column would duplicate up to 200 KB per note and needs a table rewrite. A SQL function would hide the query, as [modules.md](../../.claude/rules/modules.md) already forbids.

## Decision

### 1. Matching uses the simple config with prefix match per word

Title and content are matched with `to_tsvector('simple', title || ' ' || content)`. The `simple` config does no stemming and no stop words, so a word is matched as written, in any language. The user's text is split on every character that is not a Unicode letter or digit, lowercased, and each word becomes a prefix term joined with `&`. A query of `gif` therefore finds "Gift", which the live list filter needs. At most 10 words are used. Operator characters never reach the query because only letters and digits survive the split, and the text is passed as a bound parameter to `to_tsquery('simple', $1)`. A query with no letter or digit returns an empty page.

Rejected: `websearch_to_tsquery` and `plainto_tsquery`, which do not match prefixes.

### 2. Relevance order and a 500 match cap while searching

While `q` is set, results are ordered by `ts_rank` descending, then `updated_at` descending, then `note_id`. `sort`, `direction` and "pinned first" do not apply, because relevance is the point of a search. At most 500 best matches are taken, so `total` is at most 500. The cursor for a search is an offset cursor. A list cursor sent with `q`, or a search cursor sent without `q`, is refused with the same 400 as an invalid cursor.

Rejected: a keyset cursor on a floating-point rank, which is unstable when notes change and hard to express in Prisma; an unlimited match list, which costs memory on large sets.

### 3. One raw SQL query, confined to one file

The match step runs one parameterized raw query, `$queryRaw` with tagged-template parameters, in `modules/notes/src/infrastructure/notes/find-search-match-ids.ts`, inside the same `readAsUser` transaction as every other read. Row-level security therefore decides visibility exactly as for every other read, and the query returns only ids of rows with `deleted_at IS NULL`. The filters (scope, folder, tags, pinned, archived, open to-dos) are applied afterwards with Prisma, restricted to the matched ids.

This is an exception to the rule that a module writes no raw SQL. It is accepted for this one query because Prisma cannot express the query, and the exception is recorded in [modules.md](../../.claude/rules/modules.md) and [boundaries.md](../architecture/boundaries.md). Any other raw SQL in a module still needs a new ADR.

### 4. The index

A GIN index `note_search_idx` on `notes.note` over `to_tsvector('simple', title || ' ' || content)` is created in the migration `20261218000000_notes_search`. The query uses the identical expression, so the planner can use the index. The index is an expression index and is not modelled in the Prisma schema, as the partial index `note_open_todo_idx` is not. The table is small because notes are unreleased, so the index is built in the migration's transaction without `CONCURRENTLY`.

## Consequences

- Search finds only what the caller can see, through the existing row-level security. No event, projection or contract for the match is needed.
- The raw SQL exception is a maintenance cost. It is limited to one file, one query and bound parameters.
- An offset cursor can skip or repeat results when notes change between pages. This is accepted for a filter box.
- Matches beyond the 500 cap are not reachable. A person who needs them must narrow the search.
- Rollback is a new migration that drops `note_search_idx`, and removing `q`. No data changes.
