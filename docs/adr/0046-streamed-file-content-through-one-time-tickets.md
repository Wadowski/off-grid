# 0046. Streamed file content through one-time content tickets

- **Status:** Accepted

## Context

The web app read file content with the bearer access token: `getFileContent` and `downloadFileVersion` called `requestBlob`, which buffered the whole file in memory, then the app saved it through an object URL or a Blob. A 64 MiB file therefore sat in browser memory twice, and the preview and download paths could not stream.

Native elements (`<a download>`, `<img>`, `<iframe>`) cannot send an `Authorization` header, so they cannot use the bearer token to fetch bytes. ADR 0040 named this as a follow-up: content should reach the browser through a URL the browser can load on its own.

## Decision

A signed-in person asks the server for a content ticket for one file they can see, or one of its versions. The server returns an opaque ticket and its expiry. The web app then points the browser at `GET /api/file-content/<ticket>`:

- an attachment ticket (download) is single use and lives 60 seconds;
- an inline ticket (image or PDF preview) can be reused and lives 5 minutes, because a PDF viewer issues several range requests.

The ticket is 32 random bytes, encoded in base64url. The server stores only its SHA-256 hash in `files.content_ticket`, with the user, file, optional version, disposition, a single-use flag, `used_at` and `expires_at`. The URL holds the ticket and nothing else. The ticket route does not read the bearer token; it redeems the ticket, reads the bytes as the ticket's user through `readAsUser`, and then streams them with the ADR 0040 headers and Range support. The ticket route answers `Referrer-Policy: no-referrer`.

A redeemed single-use ticket is marked used in one conditional `UPDATE`, so two parallel redeems cannot both succeed. An expired, unknown or malformed ticket answers 404 with the same body as any other not-found. An hourly worker deletes rows past their expiry. Nothing logs a ticket, a file id or a file name.

The redeem lookup runs before any user context exists, so it uses a read and update policy keyed on the transaction setting `app.files_content_ticket_hash`. The existing policies are not widened.

The ticket never widens access. Bytes are still read through `readAsUser` as the ticket's user, so row-level security and the trash rules apply at redeem time. A file trashed after the ticket was issued answers 404.

The version history download uses the same tickets, so no blob path remains in the web app.

## Alternatives

- A scoped cookie on `/api/file-content`: a second credential the server must refresh and protect against CSRF, and it binds access to a browser rather than to one file.
- A stateless signed URL (HMAC with an expiry): needs a new secret and cannot be single use.
- An in-memory ticket map: forbidden by `.claude/rules/shared-state.md`, and it breaks with more than one instance or a restart mid-download.
- A service worker that adds the bearer token: complex, and fails on first load.
- Streaming fetch with the File System Access API: not available in Firefox or Safari.

## Consequences

- Downloads and previews stream from the server. The page never holds the bytes, so a 64 MiB file uses no browser memory for its content.
- The bearer model of ADR 0016 is unchanged. There is no new cookie and no new CSRF surface.
- An inline ticket is valid for five minutes and can show an image or a PDF to whoever holds the link. A single-use attachment ticket is valid for 60 seconds. Both stay out of logs and the referrer. The exposure is documented in `docs/privacy.md`.
- A PDF that keeps paging for more than five minutes after its ticket expires fails until the person reopens the preview.
- The image preview reports a failed load through its `onError` callback, and Try again asks for a new ticket. The PDF previewer cannot detect an iframe error, so it stays silent on failure; this is accepted.
- The `files.content_ticket` table is added by one migration. Rolling back is a revert of the change; the table can stay unused.
- Dev note: with `VITE_API_ORIGIN` set to another origin, the PDF `frame-ancestors 'self'` policy blocks the embed. The default same-origin deployment (ADR 0043) is unaffected.
