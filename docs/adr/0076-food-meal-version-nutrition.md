# 0076. Food meal versions: computed nutrition, allergens and diet types, cached per version

- **Status:** Proposed

## Context

[ADR 0065](0065-food-data-model.md) says nutrition, allergens and diet types are computed from a meal version's ingredients and cached on the version. OG-341 needs the rules for that: how a quantity scales a per-100 value, what a missing value does, and when a cache is rebuilt.

## Decision

- We will store nutrient amounts per 100 g or per 100 ml for mass and volume ingredients, and per piece for count ingredients. A line scales the amount by its quantity divided by that basis. Per-serving totals divide the sum by the version's servings.
- We will include every ingredient line in the totals, optional lines too, and in the allergens and diet types. A version can then never hide an allergen.
- We will mark a nutrient total as partial when any line's ingredient has no value for that nutrient. We will not treat a missing value as zero.
- We will return the union of the lines' allergens, sorted.
- We will return a diet type only when every line's ingredient has it.
- We will cache the result per version in `meal_version_nutrition`, a table with a JSON payload. A version with no cache row is computed on first read.
- We will rebuild the cache of every version that uses an ingredient when `ingredient-updated-v1` is handled, archived versions included. The subscriber runs as the food module against the food module's own data.

## Consequences

- A correction to an ingredient changes the displayed nutrition of past versions. This is accepted by ADR 0065.
- The nutrient basis is a convention that ingredient entry must follow. A later ADR must change it if ingredients need another basis.
- A cache row can be rebuilt at any time from the ingredients, so the table holds no data that is not derived.
