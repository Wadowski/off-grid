# 0080. Meal plan prep events and the sleep window

- **Status:** Accepted
- **Follows:** [ADR 0002](0002-outbox-events-and-projections.md) (events), [ADR 0075](0075-food-meal-steps-and-images.md) (early-prep steps), [ADR 0077](0077-food-day-plans.md) (plan item events)

## Context

A meal step can carry an early-prep lead time, such as soaking oats 4 hours before breakfast. The calendar module needs those steps to create a reminder event for each. The `meal-plan-item-*-v1` payloads do not carry them, the calendar module may not read the food schema, and a released event version is frozen. A lead time counted back from a meal often lands in the night.

## Decision

- We will publish `meal-plan-item-created-v2` and `meal-plan-item-updated-v2`, which add `prepSteps`: the position, label, lead time and duration of each step of the pinned meal version that has a lead time. Instruction text is not sent. `meal-plan-item-removed-v1` stays. The calendar keeps its v1 subscribers, which create the meal event only, so rows written before an upgrade are still delivered.
- The calendar applies all plan item events through one subscription, so they keep their order. It reads the retained outbox from the start and ignores a source version it has already applied. The earlier subscriber names stay registered as no-ops, because pruning waits for every stored cursor.
- Food publishes facts only. All scheduling is in the calendar module.
- A prep event starts at the meal start minus the lead time, and lasts the step duration, or 15 minutes when none is set.
- The sleep window is 22:00 to 07:00 in the person's local time. A prep event that would start inside it ends at 22:00 before the window, so the lead time only grows. A step longer than the waking day starts at 07:00 at or before that point instead. The window does not move meal events, since the person chose the meal time.
- A prep event notifies at its start through an `event_reminder` row with offset 0. A step whose start has passed when the event is created or retimed gets the title prefix "Start now: " and notifies at the next reminder tick, also when the meal itself has started.

## Consequences

- Prep labels, which are text a person wrote, are in outbox rows for the retention period.
- Items planned before this change get prep events at their next update. There is no backfill.
- Logging a past meal sends one notification for each prep step.
- A change of time zone does not retime existing events.
- The sleep window is fixed. A setting for it needs follow-up work.
