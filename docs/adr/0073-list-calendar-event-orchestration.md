# 0073. Shopping list calendar event: cross-module orchestration through injected ports

- **Status:** Accepted
- **Cites:** [ADR 0002](0002-outbox-events-and-projections.md), [ADR 0006](0006-modular-monolith.md), [ADR 0009](0009-table-ownership-scopes.md), [ADR 0060](0060-generic-linkable-entity-kinds.md), [ADR 0071](0071-lists-as-linkable-entities.md)

## Context

A person creates a calendar event from a shopping list and sees the event and the list linked on both sides. The request names a calendar. The event is created through the calendar API and the link through the links API, so the calendar and relations rules stay the only source of truth for who may create an event in a calendar and who may link what.

Modules may not import another module's code, and each module touches only its own schema ([ADR 0006](0006-modular-monolith.md), [ADR 0009](0009-table-ownership-scopes.md)). Each module has its own database login and transaction. So one SQL transaction over the calendar and the relations tables is not possible, and a cross-module action must be compensated when a later step fails. Events are asynchronous, so they cannot answer the caller with the created event and link in one response.

The relations projection of a calendar event is fed by the outbox ([ADR 0002](0002-outbox-events-and-projections.md)). A link to an event created a moment ago can therefore be refused with 404 until the projection has the row.

## Decision

- We will add the route `POST /api/lists/:id/calendar-event` to the lists module. The lists module owns the route, the list access check and the rule that only shopping lists qualify. It imports no other module.
- The lists module calls the calendar and relations APIs through ports: `createEvent`, `linkListToEvent` and `removeEvent`. Each returns a closed outcome union, never an HTTP object. `apps/main-server` implements the ports by calling the existing HTTP routes in process (Fastify `inject`). The implementation forwards the caller's `authorization`, `x-offgrid-family-id` and `x-trace-id` headers, and the original remote address, so that each injected call is authenticated and rate limited as the caller. The server middleware resolves the identity again for each call. The lists code never reads these headers.
- The ports are request-bound. The route asks the context for the ports of the current request, and the ports come from the Fastify instance the request arrived on. No global or module-level state holds them.
- The use case runs in this order: load the list under the caller's context, refusing a list that is not visible, trashed, below edit access, or not of type shopping; create the event; link the list to the event with a bounded wait that retries only on 404 (the projection lag), with a total cap of 5 seconds; if the link fails, remove the event with up to 3 attempts.
- If every removal attempt fails, the server logs the ids only and leaves the event. There is no sweeper and no new table. The person can delete the event in the calendar.
- The default event title is the list title. The list title is read under the caller's context and is never logged.
- No transaction spans the two modules, and no new event, migration or module is added. Lists publishes no event for this action.

## Rejected alternatives

- A single database transaction across the calendar and relations tables. It breaks the module boundaries and the separate database logins of [ADR 0006](0006-modular-monolith.md) and [ADR 0009](0009-table-ownership-scopes.md).
- A saga through events, where lists publishes "event requested" and the calendar consumes it. The response could not carry the event and link, and the caller could not learn that the link failed. It would also need new events for a synchronous action.
- The route in `apps/main-server`, composing three APIs. The list access rule and the shopping rule would then live outside the lists module. This is the fallback if the ports prove awkward.

## Consequences

- Easier: each module keeps its own access rules, and the lists module owns its route and its checks.
- Harder: one user action counts as several requests against the rate limit and writes several log lines, because each injected call runs the global hooks. The original address is forwarded so the caller's own bucket is used.
- A failed removal after a failed link leaves an orphan event. This is accepted for now and is logged with ids only.
- A client that retries after a 502 creates a new attempt. Because the first event was removed, this does not duplicate an event. After a lost response with success, a retry creates a second event, as the calendar API does.
- Rollback: the change is additive. Revert the commits. No migration, event or data needs undoing.

## Links

[ADR 0002](0002-outbox-events-and-projections.md), [ADR 0006](0006-modular-monolith.md), [ADR 0009](0009-table-ownership-scopes.md), [ADR 0060](0060-generic-linkable-entity-kinds.md), [ADR 0071](0071-lists-as-linkable-entities.md).
