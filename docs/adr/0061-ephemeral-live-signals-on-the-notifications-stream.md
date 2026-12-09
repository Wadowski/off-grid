# 0061. Ephemeral live signals on the notifications stream

- **Status:** Accepted

## Context

The web client receives live updates through one server-sent events stream, `GET /me/notifications/stream`. The stream carries notices: each notice is stored in the inbox, has an `id`, and can be replayed with `Last-Event-ID` ([ADR 0026](0026-notifications-map-domain-facts.md)).

The notes module tells the sharee of a new share with a "note shared with you" notice ([ADR 0054](0054-note-sharing.md) section 6). A removed share makes no notice, so an open page keeps listing a note the person no longer may read. [OG-251](https://linear.app/offgridos/issue/OG-251) puts the "Shared with me" list on desktop and phone. It must drop a removed share without a reload. ADR 0054 section 6 says removal makes no notice, and that stays true: a removal notice would appear in the inbox, which the person did not ask for.

The page needs a signal that carries no data and is not stored. Three ways were considered:

- A new stream endpoint for share changes. This would copy the existing stream's authentication, session expiry, heartbeat, per-user hub, reconnect and web provider, and it would open a second connection for each tab.
- A persisted notice of removal. It would show in the inbox and in unread counts, and ADR 0054 section 6 rules it out.
- A notice with a made-up type. It would break consumers of the notice type schema.

## Decision

### 1. A signal is a second frame on the existing stream

- We will send an ephemeral `signal` frame on the existing `GET /me/notifications/stream`. There is no new endpoint.
- A signal is not stored. It makes no inbox row, has no `id:` line, does not change what `Last-Event-ID` replays, and is not counted as unread.
- A signal goes only to the open streams of the one user it is for. The hub is keyed by user id, as it is for notices. A signal is never sent to the sharer or the owner.
- The frame has the form `event: signal` with a JSON `data` payload. The payload has a `kind` and nothing else: no ids, names, titles or content. Logs carry no payload.

### 2. The first signal kind is for a removed share

- The notifications module consumes `note-share-removed-v1` ([ADR 0054](0054-note-sharing.md) section 6), which is already released. It sends the sharee one signal with `kind` `shared-notes-changed`. It writes nothing to the database.
- A `note-share-added-v1` needs no signal: the existing "note shared with you" notice already reaches the web client.
- The consumer follows the existing subscriber conventions: its subscriber name has the inbox prefix, it runs as the notifications module, and a re-delivered event is harmless.

### 3. Clients ignore what they do not know

- The contract `streamSignalSchema` lists the known kinds. A client ignores a signal whose kind it does not know, so a new kind can be added later without breaking older clients.
- Clients must not treat a missing signal as a fact. A signal is a hint to refresh. Clients keep a fallback refresh on focus, on tab visibility and on a 30 second interval, so a lost signal (stream down, queue overflow, process restart) is corrected later.

### 4. Scope

- The in-memory hub works for one server process, the same limit as notices today.
- Cascade deletes publish no share events ([ADR 0054](0054-note-sharing.md) section 6). They are covered by the fallback refresh and by the not-found answer when the open note is read.
- No event is added or versioned. No migration is needed.

## Consequences

- The stream gains a second frame type. Every client of `GET /me/notifications/stream` must accept `event: signal` and ignore unknown kinds. The api-client does this.
- Shares removed by a cascade are not pushed. A client may show a removed note for up to 30 seconds, until its fallback refresh runs.
- Rolling back is a revert of the signal code. The web client keeps working on the fallback refresh alone.
- The OpenAPI description of the stream documents the signal frame, so the contract stays the single source for both sides.
