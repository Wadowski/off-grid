# 0060. Generic linkable entity kinds: a kind is a plug-in

- **Status:** Accepted
- **Amends:** [ADR 0031](0031-cross-entity-links.md), [ADR 0049](0049-files-as-linkable-entities.md), [ADR 0055](0055-notes-as-linkable-entities.md)

## Context

[ADR 0031](0031-cross-entity-links.md) introduced links between entities, and [ADR 0055](0055-notes-as-linkable-entities.md) added notes as link ends. The relations core, the contracts and the route mappers grew note-specific branches: a note-to-note refusal, note access checks, note folder chains and per-kind title finders. The cross-entity links module must connect every kind of entity, so these branches must move out of the core.

## Decision

1. A linkable kind is defined in four parts, and each part sits in one place.
   - **Contracts (wire).** One file per kind in `packages/contracts/src/linkable-kind-<kind>.ts` with `type`, `endSchema` and `linksWith`. `packages/contracts/src/linkable-kinds.ts` lists the kinds once. The type enum, the end union, the request pair rule and the OpenAPI enum are derived from that registry.
   - **Adapter (relations read side).** One folder per kind in `modules/relations/src/infrastructure/link-kinds/<kind>/`, listed once in `link-kind-adapters.ts`. The registry is typed `Record<LinkableEntityType, LinkKindAdapter>`, so a kind without an adapter fails `pnpm typecheck`. An adapter resolves the ends a caller may see, with the title, the caller's access (`read` or `write`) and the kind's extra wire fields.
   - **Projection feed (relations write side).** Per-kind event handlers under `modules/relations/src/events/<kind>/`, as before.
   - **Storage.** `relations.linkable_entity` carries every kind. Lifecycle is generic: `deleted_at` (trash), `container_id` (parent chain) and `links_governed_by_end` (whether link rights follow the end's own access). Sharing is generic: `relations.linkable_entity_grant` (`view` or `edit`). Trees are generic: `relations.linkable_container` (a parent chain with a trash marker).
2. The core use cases (create, list, remove) call only the dispatcher `resolveLinkEnds`. They contain no kind names.
3. The pair rule is data: each kind declares `linksWith`. A pair not listed is refused with `422 LINK_PAIR_NOT_ALLOWED`. This replaces the released `NOTE_TO_NOTE_LINK` code.
4. Removal checks both ends only for kinds with `endGovernsLinks` (today: notes), so calendar and file behaviour is unchanged.
5. Files keep their own `relations.linkable_file` table and reach the core through the file adapter. Moving files onto the generic tables is a follow-up.

## Amendments

- [ADR 0031](0031-cross-entity-links.md): the pair rule and the error codes are data and generic; the core no longer names kinds.
- [ADR 0049](0049-files-as-linkable-entities.md): files stay on `linkable_file`, now behind an adapter.
- [ADR 0055](0055-notes-as-linkable-entities.md): notes move to the generic tables with a data-copy migration. The rejection of "widening `linkable_entity`" in ADR 0055 is superseded for two fields only: `deleted_at` and `container_id` are generic lifecycle fields, not note-only columns. Grants and containers are separate generic tables. The note folder depth cap and the note event handlers stay note-specific.

## Consequences

- Adding a kind with a title, an owner, trash and optional sharing or folders needs no migration on the link tables. It needs a contract file, a registry line, an adapter folder, an adapter registry line and its projection feed.
- The `cross_entity_link` type CHECKs accept any kind-shaped identifier, so no link migration is needed per kind.
- Note-to-note links stay refused.
- The old note tables and their policies remain for one release and are dropped in a follow-up, so a code rollback within that release still finds them. Their contents go stale after the switch, so a rollback means restoring a backup or replaying retained events.
