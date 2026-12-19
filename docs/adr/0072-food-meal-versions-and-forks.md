# 0072. Food meals: immutable versions, publishing and forking

- **Status:** Proposed

## Context

[ADR 0065](0065-food-data-model.md) says a meal has immutable versions and that anyone can fork a meal, and [ADR 0070](0070-food-ingredient-editing.md) limits ingredient edits to the creator. The meals API (OG-338) needs concrete rules for who may publish a version, what a fork copies, and how the tables enforce immutability.

## Decision

- We will store a meal as a `meal` row plus immutable `meal_version` rows. A version has its own ingredients (`meal_version_ingredient`) and translations (`meal_translation`). The translations hang on the version, so an old version never changes.
- We will let only the creator of a meal publish a new version or archive the meal. Another signed-in person gets `403 FORBIDDEN`. The check lives in the use case, because the food tables are `shared` and have no row-level security.
- We will let every signed-in person read any meal and any version, archived meals included.
- We will give a published version only what the owner sends. Nothing is copied from older versions.
- We will require `basedOnVersion` when publishing. A value that is not the current version gives `409 VERSION_CONFLICT` with `currentVersion`. Publishing on an archived meal gives `409 CONFLICT`.
- We will enforce immutability in the database: the application role `offgrid_app` has no `UPDATE` and no `DELETE` on `meal_version`, `meal_version_ingredient` and `meal_translation`, and no `DELETE` on `meal`. The meal row can be updated, for its current version, its title key, its archive time and its row version.
- We will keep the current version as `meal.current_version_id`, a deferred foreign key to `meal_version`, so a meal never has no current version and the meal and its first version can be inserted in one transaction.
- We will let any signed-in person, the owner included, fork any version of any meal, archived or not. A fork is a new meal owned by the forker, with version 1 holding a copy of the source version's content and `forked_from_version_id` pointing at the source version. The fork copies ingredients that have been archived since, because the content was accepted when it was written.
- We will reject archived or unknown ingredients when a meal or a version is written, with `400 VALIDATION_FAILED`.
- We will allow 1 to 200 ingredient lines per version, and the same ingredient more than once.
- We will store `cover_file_id` as a plain `uuid`, with no check against the files module. Covers belong to OG-340.
- We will publish `meal-created-v1` (with the fork origin), `meal-version-published-v1` and `meal-archived-v1` through the outbox in the same transaction as the change. The payloads carry the version snapshot with ingredient ids, quantities and the optional flag, so a later projection can compute nutrition. They carry no creator, notes or translations.
- We will archive, never delete. Archiving is idempotent, publishes its event only the first time, and there is no un-archive.
- This amends ADR 0065 with `meal_translation`, `current_version_id`, the fork rule and the archived-ingredient rule. The rest of that record stands.

## Consequences

- Nobody but the creator can fix a meal. A person who wants a changed meal forks it.
- Forks keep a link to their source version but never merge back.
- The meal row keeps a `title_key` copy of the current title so that search can sort and page by name. Publishing writes it in the same transaction.
- A later issue that wants to change a version must add a new version, since the database refuses updates.
