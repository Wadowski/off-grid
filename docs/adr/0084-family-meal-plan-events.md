# 0084. Calendar: family meal events per assigned member and cleanup on departure

- **Status:** Accepted

## Context

[ADR 0082](0082-food-family-meal-plans.md) publishes family plan items with the ids of the members who eat them. The calendar keeps meal and prep events in each person's Meal plan calendar, and its source links are private to their user, so one user context cannot list who else has events for an item. Family membership reaches the calendar through a second subscription, so the membership projection can be ahead of or behind the meal events. ADR 0082 expected food to publish the items again when a membership changes. That would need new food policies for a subscriber without a user and version bumps that conflict with people editing the plan.

## Decision

- We will create the meal and prep events of a family item in the Meal plan calendar of each assignee.
- We will store who has events for each family item in `calendar.source_audience`, and which members have left in `calendar.source_departure`, both with the `family` scope.
- We will handle `family-member-added-v1` and `family-member-removed-v1` in the same subscription as the plan item events, so they apply in outbox order. The meal handler does not read `calendar.family_membership`.
- When a member leaves, the calendar removes that member's upcoming events of the family's meals, with their reminders, and keeps the past ones. Food does not publish the items again.
- An event is upcoming when its start, including a time the member moved, is after the time the removal event occurred. Each event is judged alone, so a past prep step of an upcoming meal stays.
- A member who joins or rejoins gets events only from each item's next change.

## Consequences

- Later changes, removals and replays of an item do not touch the events a departed member keeps.
- Family items planned or changed before this release get events only at their next change.
- If a departure cannot be applied after its retries, it goes to the dead letters and the member keeps the upcoming events. A later change of such an item then treats them as unassigned and removes that item's events, past ones included. A failed join leaves the member without new events until it is replayed. We accept this instead of halting all meal events.
- A kept event shows a planned meal that its owner can no longer read. Its owner can still change it, for example its time, but cannot delete it or move it to another calendar, because it is an event of the meal plan in a calendar the system manages.
- `calendar.source_audience` and `calendar.source_departure` hold family and user ids, and nothing prunes them.
- The membership is stored twice in the calendar, once for access and once for the meal events.
