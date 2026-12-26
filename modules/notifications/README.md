# @offgrid/notifications

Purpose: the one place that owns every notice to a person. It stores the inbox and delivers each notice through the channels that are registered. See [ADR 0025](../../docs/adr/0025-one-module-owns-notifications.md).

Public API: only `createNotificationsModule` from `src/index.ts`. Other code imports nothing else from this package.

Owner: module team (notifications)

## Data

- `notifications.notification` (scope `user`): the inbox. One row per notice: its type, its `data` (a JSON object of strings), the created time and the read time. Added by migration `20261113000000_notifications_inbox`, which copies the rows of the former `identity.notification` table and drops it.

## Events

The module consumes domain facts and maps each one to a notice. The mapping is one constant, `FACT_NOTICES` in `src/constants.ts`:

- `password-changed-v1` → `password-changed`
- `recovery-code-regenerated-v1` → `recovery-code-regenerated`
- `calendar-event-guest-invited-v1` → `event-invited`, for the invited guest, with `data = { eventId }`
- `calendar-reminder-due-v1` → `event-reminder`, for the creator of the reminder, with `data = { eventId }`
- `calendar-meal-plan-reminder-due-v1` → `meal-reminder`, for the creator of the reminder, in the `meal-planner` category, with `data = { eventId }`
- `note-mention-added-v1` → `note-mentioned`, for the mentioned person, in the `notes` category, with `data = { noteId, mentionedByUserId, mentionedByDisplayName }`. The notice carries no title or text of the note (ADR 0057).
- `list-mention-added-v1` → `list-mentioned`, for the mentioned person, in the `lists` category, with `data = { listId, mentionedByUserId, mentionedByDisplayName }` and `itemId` too when the mention is in item text. The notice carries no title or text of the list or the item (ADR 0066 section 4).

Each subscriber writes the inbox item in its own transaction. The item's id is the id of the fact itself, so a redelivered fact leaves one item and two reminders of one event leave two items. The producer publishes the fact in the same transaction as the change, so a rolled-back change leaves no item. A producer never names a notice type. See [ADR 0026](../../docs/adr/0026-notifications-map-domain-facts.md).

One notice needs more than the fact. `note-share-added-v1` becomes a `note-shared` notice (category `notes`) for `sharedWithUserId` through its own subscriber in `src/events/note-shared/`, because the fact carries no name. The notice data holds `noteId`, `sharedByUserId` and `sharedByDisplayName`, never the note title or text. The name comes from `notifications.user_name`, the module's own copy of the display name of every account, fed by `user-created-v1` and `user-profile-updated-v1` in `src/events/user-names/` (migration `20261218000100_notifications_user_names`, scope `user`; any signed-in user can read the rows, only the owner writes, no email). A person with no row yet gets the notice with an empty name. The inbox id is the event id, so a redelivery adds nothing. A level change publishes the fact again with a new id, so the subscriber adds no notice when the person already has a `note-shared` notice for the same `noteId`. `note-share-removed-v1` makes no notice. Its subscriber in `src/events/note-share-removed/` sends the sharee one ephemeral `signal` frame of kind `shared-notes-changed` on the stream, with no inbox row and no id ([ADR 0061](../../docs/adr/0061-ephemeral-live-signals-on-the-notifications-stream.md)).

`user-notified-v1` is retired. It stays in the contracts because it is a released event, and no module publishes it.

## Routes

- `GET /api/me/notifications`: the caller's items, newest first, one page at a time. Query: `limit` (1 to 50, default 20), `cursor`, an opaque value that the previous page returned as `nextCursor` (omit it for the first page), `category` (`calendar`, `meal-planner`, `account-security`, `notes` or `lists`) and `unread` (only the value `true`). `category` and `unread` combine. Each item has a `category` taken from `NOTIFICATION_CATEGORY_BY_TYPE` in `src/constants.ts`, which maps every notice type to one category; a new type needs one entry there and fails to compile without it. Response: `{ notifications: [{ id, type, category, data, createdAt, readAt }], unreadCount, nextCursor, total }`. `total` counts the items that match the filters, and the paging walks only those items. `unreadCount` is the caller's unread count across the whole inbox, not the filter and not the page, so the bell badge does not change when a filter is set. `nextCursor` is `null` on the last page. A `limit` outside 1 to 50, an unknown `category`, an `unread` value other than `true`, or a cursor the server did not issue, gets `400 VALIDATION_FAILED`. The cursor carries only a timestamp and an item id, and the error never echoes it. Filters are stored on the existing `type` and `read_at` columns, so no migration is needed.
- `POST /api/me/notifications/:notificationId/read`: marks one item read and returns `204`. Re-marking keeps the first read time. An item that is not the caller's gets `404 NOT_FOUND`.
- `POST /api/me/notifications/read-all`: marks every unread item of the caller read, whatever the category, and returns `200 { updated }`, where `updated` is the number of items that were unread (0 when none). Items already read keep their first read time, and another person's items are never touched. It takes no body. Without a signed-in person it gets `401 UNAUTHENTICATED`.
- `GET /api/me/notifications/stream`: opens a live stream of the caller's new items as Server-Sent Events (`text/event-stream`). Without a signed-in person it gets `401 UNAUTHENTICATED` as JSON. Each new item is one frame: `event: notification`, `id: <item id>` and `data: <the list item as JSON on one line>`, ended by a blank line. Every 25 seconds (`NOTIFICATION_STREAM_HEARTBEAT_MS`) a `: heartbeat` comment is sent. The stream carries only the caller's items. On reconnect the client sends `Last-Event-ID` with the id of the last notice it received. A valid id of one of the caller's notices replays the caller's notices newer than it, oldest first, as the same frames, before live frames; "newer" means after that row in `(createdAt, notificationId)` order. Live notices that arrive during the replay are held and sent after it, with ids already replayed dropped, so nothing is sent twice. An id that is not a UUID, is unknown, or belongs to another person gets a `: reset` comment and no replay. More than 200 newer notices also gets `: reset` and no replay. A replay read failure gets `: reset` and the stream stays live. Without the header nothing is replayed. Clients send the bearer header with `fetch`, because `EventSource` cannot.
  The stream ends, and its subscription and timers are released, when the client disconnects, when the server stops, when the session is revoked, expired or its account is no longer active (checked on each heartbeat through `verifySession`, the same verification as any request), or when the access token expires (`accessExpiresAt`). A failed check is logged by error type only and keeps the stream open until the next heartbeat or the expiry. A person has at most `MAX_NOTIFICATION_STREAMS_PER_USER` (10) open streams. Opening one more closes that person's oldest stream, and no other person's stream is affected.
  Open streams are held in the in-process hub. The route is registered in `src/http/register-stream-notifications.ts`, and the streaming code is in `src/http/stream/`. Any reverse proxy placed in front of the server must not buffer `/api/me/notifications/stream`, which the route marks with `x-accel-buffering: no`.

## Channels

A channel is a way to reach a person besides the inbox: `NotificationChannel` in `src/types.ts`, with `deliver(notice)`. The inbox is always written, in the subscriber's transaction. Channels run after that transaction commits, through `deliverToChannels`, which never throws. A channel that fails is logged by its name and error type only, and the other channels still run.

The realtime channel is always registered first, in front of any channels passed in the options (`createRealtimeChannel` in `src/infrastructure/realtime/`, name `REALTIME_CHANNEL_NAME`). Mobile push, web push ([ADR 0024](../../docs/adr/0024-browser-notifications-web-push.md)) and email each register one by passing it in the options. No caller changes.

A subscriber calls the channels only when its inbox insert actually added a row. A fact that is redelivered (same notification id, so `skipDuplicates` inserts nothing) calls no channel a second time. Any future channel inherits this, so mail and push do not repeat either.

## Realtime

The hub lives in `src/infrastructure/realtime/` and its worker in `src/workers/realtime/`. The hub holds the open realtime streams of each person. `createNotificationHub` lets code subscribe per user, publish a notice to that user's open subscribers in publish order, unsubscribe, and close all of them. Each subscriber has a bounded queue of 100 pending notices (`SUBSCRIBER_QUEUE_LIMIT`). A subscriber whose queue overflows, or whose send fails, is closed once and removed. The other subscribers keep receiving. A send failure is logged by its error type only. `publish` never throws and never waits for a stream to send.

The realtime channel publishes each new notice to the hub after the inbox transaction commits. The payload is the list item that `GET /api/me/notifications` returns (`id`, `type`, `category`, `data`, `createdAt`, `readAt: null`), and it goes only to the subscribers of the notice's user. A rolled-back change publishes nothing, and a failed publish is logged by name and error type while the inbox row stays.

The module creates one hub per process, shared by the realtime channel and the realtime worker, and closes it through that worker when the server stops. The hub is not exported from `src/index.ts`. Its open streams are in process memory only, which is per instance by nature. See [ADR 0035](../../docs/adr/0035-realtime-notifications-over-sse.md) and [ADR 0019](../../docs/adr/0019-state-shared-between-instances.md). A second instance would not see these streams, so multi-instance fan-out needs its own ADR.

## Layout

```
src/types.ts                       all types of the module
src/constants.ts                   module constants
src/application/inbox/             list, mark read, mark all read and write the inbox
src/application/channels/          deliver a notice to the registered channels
src/application/errors/            NotificationNotFoundError
src/infrastructure/inbox/          one file per table operation
src/infrastructure/realtime/       in-process hub of open streams per person
src/events/                        one subscriber per domain fact
src/http/                          the four routes and the stream
src/workers/realtime/              starts and stops the hub with the server
```

## Not built yet

- Fan-out across instances. This needs its own ADR.
- Delivery state per channel. A table with one row per notice and channel is added with the first channel, since the inbox row is the only delivery state today.
- Any web app screen for the inbox. None is shown for now.
