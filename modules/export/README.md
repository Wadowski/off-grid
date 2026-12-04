# @offgrid/export

Purpose: full data export for a family.
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: module team (export)

## Data to include later

Export is not built yet. When it is, it must include the file data of the family or user, which the files module owns:

- File bytes. They are on the files volume, behind the files storage port.
- File names, folder tree and drives, and file versions. They are rows in the `files` schema of the database.

The export does not call the files storage port and does not copy `data/files`, because the folder layout uses opaque storage keys. The export module asks the files module for its bytes through a versioned event defined in `packages/contracts`. The files module reads the bytes, pairs them with the names from its own schema and writes them into an export folder it owns. The export module receives only a reference to that folder, through an event. The files module deletes the export folder when the export finishes or fails, so the personal data in it does not outlive the export. See [ADR 0033](../../docs/adr/0033-file-bytes-on-a-disk-volume.md), Export. The event names are defined by the export work, with the new-event process. Export is never feature-gated ([CLAUDE.md](../../CLAUDE.md)).
