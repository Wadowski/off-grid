# 0081. Moving meal and prep events

- **Status:** Accepted
- **Follows:** [ADR 0067](0067-system-created-calendars.md) (system calendars), [ADR 0080](0080-meal-plan-prep-events.md) (prep events)

## Context

A person may want to do a meal or a prep step at another time than the plan says, without changing the plan. Each event made from a planned meal has a source link that holds the wanted state of the event. Plan updates and the nightly reconcile job wrote the planned time back, so a moved time was lost. Nothing refused deleting a generated event, or adding events to the Meal plan calendar by hand.

## Decision

- Moving an event is a calendar change only. No event is published to the food module and no food data changes.
- A change to an event with a source link publishes no `calendar.event.updated`. Generated events are never announced as created, so an update alone would be a version gap that halts the consumer.
- A change of the start or end of an event with a source link sets `time_overridden` and stores the new times on the link, in the same transaction.
- A later plan update keeps an overridden start and end, also when the planned meal moves to another day. It still updates the title. Removing the planned meal deletes overridden events too.
- A meal event and its prep events are moved one by one. Prep times keep following the planned meal time, not the moved meal event.
- Plan updates, the reconcile job and `PATCH /events/:id` lock the source link before they read or write, always the link before the event.
- The link stores the planned date, because an event can start on another day. `GET /events/:id` returns the planned meal and its date to the owner of the link only. The web app reads the meal details from the food API.
- A generated event cannot be deleted, moved to another calendar or made an all-day event. No event can be created in or moved into a calendar that the system manages. The rules are fixed in the use cases, as in ADR 0067.

## Consequences

- A time that a person changed before this release is not marked as moved, so the next plan update still replaces it.
- There is no way to return a moved event to the planned time.
- When a planned meal moves to another day, a moved event stays where the person put it, and its details show the new planned date.
- A plan update that pins another meal version replaces the prep events, so a moved time of an old step is dropped with it.
- Events that a person added to the Meal plan calendar before this change stay editable and deletable.
