# 0074. Food meals: steps with optional early-prep lead time, and images

- **Status:** Proposed

## Context

[ADR 0072](0072-food-meal-versions-and-forks.md) stores a meal as immutable versions with ingredients and translations. A meal also needs ordered cooking steps, some of which must start long before the meal (marinating, thawing), and a few images. A later issue (OG-347) turns early-prep steps into calendar events.

## Decision

- We will store steps and images as content of the meal version, in `meal_version_step` and `meal_version_image`. They are written in the same transaction as the version and the application role `offgrid_app` has no `UPDATE` and no `DELETE` on them.
- We will keep the order as `sort_order`. The API has no position field; the order of the array is the order.
- We will give a step an instruction, an optional duration in minutes, and an optional early-prep lead time in whole minutes with a label. The lead time and the label are both set or both absent. The lead time is 1 to 20160 minutes (14 days).
- We will send no reminder offset. The lead time is the only timing.
- We will allow 0 to 100 steps and 0 to 20 images per version, with `steps` and `images` optional on input and defaulting to `[]`.
- We will store an image as a plain `uuid` file id with an optional caption, with no check against the files module, as for `cover_file_id`. A file that is later deleted leaves a dangling id, so clients must tolerate a missing file.
- We will let a fork copy the steps and images of the source version.
- We will leave the released `meal-created-v1` and `meal-version-published-v1` payloads unchanged. OG-347 adds `-v2` events with its consumer.
- This amends ADR 0065 and ADR 0072 with the two tables.

## Consequences

- The limits can only be widened by a new migration.
- The cover stays a separate field and need not be one of the images.
- Nothing outside the food module sees steps or images until a `-v2` event carries them.
