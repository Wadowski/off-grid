# 0083. Food: member nutrition totals

- **Status:** Proposed

## Context

A person wants to see what a family member eats over a day or a week: energy, macronutrients, micronutrients, allergens and diet types. The meal plans from [ADR 0077](0077-food-day-plans.md) and [ADR 0082](0082-food-family-meal-plans.md) pin a meal version and record assignees with optional servings, but nothing says how many servings a member without an override eats, whose plans count, or what to show when an ingredient has no nutrition value.

## Decision

- We will compute the totals on read in the food module, from the pinned meal version's nutrition per serving. Nothing new is stored and no event is published.
- A member eats their assignee servings override, and one serving without it. This also holds for a personal plan.
- A member's own totals use their personal plan and the family plan. The totals another member sees use the family plan only, so a personal plan stays private. A person outside the active family is answered as if they did not exist.
- Each total is marked partial on its own, when any included meal lacks the value or has a partial one. A missing value is shown as unknown, never as zero.
- The banner on the screen names the meals that miss a macronutrient value. A missing micronutrient is marked on its row only.
- The average per day divides the period total by the days that have a meal for the member.
- The contract accepts the same date range as the meal plan list. The web asks for one day or one week.

## Consequences

- The totals always follow the plan, with no projection to keep in step.
- A member who eats less or more than one serving is only counted correctly when the planner records it.
- Reading a long range does more work, which the date range limit bounds.
- A total marked partial is a lower bound.
- Goals and targets are not part of this decision.
