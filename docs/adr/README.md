# Architecture decision records

Architecture decisions live here, one file per decision. Read the records that touch your change before you start (see [CONTRIBUTING.md](../../CONTRIBUTING.md)).

## Process

1. Copy [0000-template.md](0000-template.md) to `NNNN-short-slug.md`, using the next free number. Numbers are never reused.
2. Set **Status** to `Proposed`, then `Accepted` once the decision is agreed and implemented.
3. An accepted record is immutable except for its status. To change a decision, write a new record and mark the old one `Superseded by NNNN`.
4. Add the record to the index below in the same change.

Statuses: `Proposed`, `Accepted`, `Superseded`.

## Index

| Number                                                              | Title                                                                                            | Status                    |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------- |
| [0001](0001-single-database.md)                                     | One Postgres database with a schema and role per module                                          | Superseded by 0009        |
| [0002](0002-outbox-events-and-projections.md)                       | Outbox events and read-only projections                                                          | Superseded by 0010        |
| [0003](0003-built-in-tunnel-deferred.md)                            | Built-in tunnel for remote access, deferred                                                      | Accepted                  |
| 0004                                                                | Intentionally skipped                                                                            | -                         |
| [0005](0005-license.md)                                             | License: FSL-1.1-ALv2 with trademark policy                                                      | Accepted                  |
| [0006](0006-modular-monolith.md)                                    | Modular monolith                                                                                 | Accepted                  |
| [0007](0007-e2e-playwright-bdd.md)                                  | End-to-end tests with Playwright-BDD                                                             | Accepted                  |
| [0008](0008-prisma-multi-schema.md)                                 | Prisma with per-module schemas, roles and RLS                                                    | Partly superseded by 0017 |
| [0009](0009-table-ownership-scopes.md)                              | Database per module with an ownership scope per table                                            | Partly superseded by 0017 |
| [0010](0010-pluggable-event-transport.md)                           | Postgres outbox as the source of events, pluggable transport                                     | Superseded by 0011        |
| [0011](0011-restricted-event-access-and-retention.md)               | Restricted event access, module-scoped delivery and retention                                    | Partly superseded by 0014 |
| [0012](0012-event-delivery-and-publish-authority.md)                | Event delivery is not tenant-filtered; publishing is limited to module roles                     | Partly superseded by 0017 |
| [0013](0013-projections-for-other-modules-only.md)                  | Projections are for another module's data only                                                   | Accepted                  |
| [0014](0014-subscriber-handlers-on-module-logins.md)                | Subscriber handlers run on their module login, with at-least-once delivery                       | Partly superseded by 0017 |
| [0015](0015-no-reverse-proxy-cors-on-the-server.md)                 | No reverse proxy; the server allows its web origins with CORS                                    | Superseded by 0043        |
| [0016](0016-local-authentication-model.md)                          | Local authentication model: passwords, sessions, registration and recovery                       | Partly superseded by 0018 |
| [0017](0017-shared-database-roles-and-prisma-migrate.md)            | Two database roles for all modules, and Prisma Migrate                                           | Proposed, amended by 0036 |
| [0018](0018-outgoing-mail-to-a-chosen-provider.md)                  | Outgoing mail to a provider the owner chooses                                                    | Accepted                  |
| [0019](0019-state-shared-between-instances.md)                      | State that must be shared between server instances lives in Postgres                             | Proposed                  |
| [0020](0020-error-records-in-postgres.md)                           | Error records are kept in Postgres for a retention period                                        | Accepted                  |
| [0021](0021-family-membership.md)                                   | Family membership: two roles, single-use invitation codes, one admin minimum                     | Proposed                  |
| [0022](0022-active-family-per-session.md)                           | Active family per session, and personal groups in the request context                            | Proposed                  |
| [0023](0023-display-names-visible-to-family-members.md)             | Display names are copied to the family module and shown to people who share a family             | Proposed                  |
| [0024](0024-browser-notifications-web-push.md)                      | Browser notifications use web push, an exception to the no-outbound rule                         | Proposed                  |
| [0025](0025-one-module-owns-notifications.md)                       | One module owns every notification                                                               | Partly superseded by 0026 |
| [0026](0026-notifications-map-domain-facts.md)                      | Notifications map domain facts to notices                                                        | Accepted                  |
| [0027](0027-invitation-preview.md)                                  | Invitation preview: a code shows its family before the person joins                              | Proposed                  |
| [0028](0028-calendar-event-time-and-versions.md)                    | Calendar events: UTC bounds fixed at write time, per-user zone, one source version per event row | Proposed                  |
| [0029](0029-event-guest-access.md)                                  | Event guests read through row-level security and cannot write                                    | Accepted                  |
| [0030](0030-calendar-reminder-dispatch.md)                          | Calendar reminders: user-owned rows, one claim function for the worker                           | Accepted                  |
| [0031](0031-cross-entity-links.md)                                  | Cross-entity links: owner-scoped links, projected titles, guests read through a projection       | Accepted                  |
| [0032](0032-outbound-update-check-and-image-pull.md)                | Outbound update check and image pull, with a separate updater and a module that owns updates     | Proposed                  |
| [0033](0033-file-bytes-on-a-disk-volume.md)                         | File bytes live on a disk volume behind a storage port                                           | Accepted                  |
| [0034](0034-files-access-model-trash-and-versions.md)               | Files: family or user drives, row-level access, soft-delete trash and immutable versions         | Accepted                  |
| [0035](0035-realtime-notifications-over-sse.md)                     | Realtime notifications over server-sent events                                                   | Proposed                  |
| [0036](0036-migrator-owns-database-objects.md)                      | The migrator owns the database and the init-created objects                                      | Proposed                  |
| [0037](0037-cross-owner-move-copy-and-removal.md)                   | Cross-owner moves copy the subtree and remove the source, with an entry limit                    | Accepted                  |
| [0038](0038-streamed-upload-request-shape.md)                       | Uploads send the raw file bytes with the name and parent in headers                              | Accepted                  |
| [0039](0039-delete-non-current-version-and-restore-copies-bytes.md) | Delete a non-current file version, and a restore copies the bytes                                | Accepted                  |
| [0040](0040-safe-headers-and-inline-preview-for-file-content.md)    | Safe headers and inline preview for file content                                                 | Accepted                  |
| [0041](0041-files-trash-purge-worker.md)                            | Files trash, purge and the retention worker                                                      | Accepted                  |
| [0042](0042-upload-progress-transport.md)                           | Upload progress uses an injected XHR transport, and the upload queue lives in memory             | Accepted                  |
| [0043](0043-same-origin-api-through-the-web-container.md)           | The API is served under `/api` on the web origin through the web container                       | Accepted                  |
| [0044](0044-confirmed-cross-owner-move-in-the-web-app.md)           | The web app allows a cross-owner move after an explicit confirmation                             | Accepted                  |
| [0045](0045-motion-tokens-and-reduced-motion.md)                    | Motion tokens and one global reduced-motion rule                                                 | Accepted                  |
| [0046](0046-streamed-file-content-through-one-time-tickets.md)      | Streamed file content through one-time content tickets                                           | Accepted                  |
| [0047](0047-deferred-dialog-close-for-exit-motion.md)               | Deferred dialog close for exit motion                                                            | Accepted                  |
| [0048](0048-route-transitions-with-view-transitions-api.md)         | Route transitions with the View Transitions API                                                  | Accepted                  |
| [0049](0049-files-as-linkable-entities.md)                          | Files as linkable entities: narrow projection, trash and visibility rules, folders               | Accepted                  |
| [0050](0050-mobile-bottom-sheet-dialogs.md)                         | Mobile bottom sheet dialogs                                                                      | Accepted                  |
| [0051](0051-in-page-view-transitions.md)                            | In-page view transitions for view switches and date steps                                        | Partly superseded by 0064 |
| [0052](0052-list-item-enter-exit-and-skeleton-cross-fade.md)        | List item enter and exit motion, and the skeleton cross-fade                                     | Accepted                  |
| [0053](0053-notes-module.md)                                        | Notes module: ownership, content, organizing, trash, concurrent saves, events and moves          | Accepted                  |
| [0054](0054-note-sharing.md)                                        | Note sharing: recipients, levels, who can share, lifecycle, access model and events              | Accepted                  |
| [0055](0055-notes-as-linkable-entities.md)                          | Notes as linkable entities: narrow projection, trash, visibility and link rights                 | Accepted                  |
| [0056](0056-note-folder-events-for-link-visibility.md)              | Note folder events for link visibility: trash and nesting for note links, sharee read rule       | Accepted                  |
| [0057](0057-note-mentions.md)                                       | Note mentions: plain-text syntax, mention audience, ignored mentions and the notes notice        | Accepted                  |
| [0058](0058-global-search-by-querying-each-modules-search.md)       | Global search queries each module's own search endpoint                                          | Proposed                  |
| [0059](0059-notes-full-text-search.md)                              | Notes full-text search: simple config, prefix match per word, one raw SQL exception              | Accepted                  |
| [0060](0060-generic-linkable-entity-kinds.md)                       | Generic linkable entity kinds: a kind is a plug-in in contracts, relations and projections       | Accepted                  |
| [0061](0061-ephemeral-live-signals-on-the-notifications-stream.md)  | Ephemeral live signals on the notifications stream                                               | Accepted                  |
| [0062](0062-markdown-preview-rendering-and-sanitizing.md)           | Markdown preview: React element rendering, no raw HTML, no images, pinned react-markdown         | Accepted                  |
| [0063](0063-notes-todo-flag.md)                                     | Notes to-do flag: a to-do is a flag on any note with an optional end date (extends 0053)         | Accepted                  |
| [0064](0064-date-steps-without-view-transition.md)                  | Date steps change the calendar in place, with no view transition                                 | Accepted                  |
| [0065](0065-food-data-model.md)                                     | Food data model: a shared library with versioned meals and owned day plans                       | Proposed                  |
| [0066](0066-lists-module-data-model.md)                             | Lists module: data model, item status, assignment, mentions, soft delete, suggestions and access | Accepted                  |
| [0067](0067-system-created-calendars.md)                            | System-created calendars: a flag on the calendar and one creation rule                           | Accepted                  |
| [0068](0068-lists-sharing-security-definer.md)                      | Lists sharing: one SECURITY DEFINER insert check and the lists share picker                      | Accepted                  |
| [0069](0069-lists-item-read-for-sharees.md)                         | Lists: sharees read the live items of a shared list, and suggestions use them                    | Accepted                  |
| [0070](0070-food-ingredient-editing.md)                             | Food ingredients: only the creator edits or archives                                             | Proposed                  |
| [0071](0071-lists-as-linkable-entities.md)                          | Lists as linkable entities: list titles in events, share events and no list-to-list links        | Accepted                  |
| [0072](0072-food-meal-versions-and-forks.md)                        | Food meals: immutable versions, publishing and forking                                           | Proposed                  |
| [0073](0073-list-calendar-event-orchestration.md)                   | Shopping list calendar event: cross-module orchestration through injected ports                  | Accepted                  |
| [0074](0074-food-meal-types.md)                                     | Food meal types: a server-wide list, many per meal, changed by the creator                       | Proposed                  |
| [0075](0075-food-meal-steps-and-images.md)                          | Food meals: steps with optional early-prep lead time, and images                                 | Proposed                  |
| [0076](0076-food-meal-version-nutrition.md)                         | Food meal versions: computed nutrition, allergens and diet types, cached per version             | Proposed                  |
| [0077](0077-food-day-plans.md)                                      | Food: personal day plans with fixed food types and meal versions pinned                          | Proposed                  |
| [0078](0078-list-item-order-and-live-updates.md)                    | List items: order by position with a done group, and live refresh on the list detail             | Accepted                  |
| [0079](0079-meal-covers-shared-through-files-publication-table.md)  | Meal covers are shared with the whole server through a files publication table                   | Accepted                  |
| [0080](0080-meal-plan-prep-events.md)                               | Meal plan prep events, the plan item event v2 and the sleep window                               | Accepted                  |
| [0081](0081-moving-meal-plan-events.md)                             | Moving meal and prep events keeps the meal plan unchanged                                        | Accepted                  |
| [0082](0082-food-family-meal-plans.md)                              | Food: family meal plans with assignees, view-only access and family member projections           | Proposed                  |
| [0083](0083-list-mentionables-endpoint.md)                          | List mentionables endpoint and shared web mention code                                           | Accepted                  |
| [0084](0084-food-member-nutrition-totals.md)                        | Food: member nutrition totals computed on read, with servings, visibility and partial rules      | Proposed                  |
| [0085](0085-family-meal-plan-events.md)                             | Calendar: family meal events per assigned member and cleanup on departure                        | Accepted                  |
| [0086](0086-skeleton-shimmer.md)                                    | A slow shimmer replaces the skeleton pulse                                                       | Accepted                  |
