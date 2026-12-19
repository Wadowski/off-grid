# @offgrid/ui

Purpose: shared React components and design tokens.
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: platform team

## Exports

- `tokens`: typed design tokens (colour in `light` and `dark` themes, space, font family, size and weight, radius, elevation, focus ring, motion).
- `tokensStylesheet`: CSS that declares every token as a `--og-*` custom property. Inject it once at the app root. Dark mode follows `prefers-color-scheme` unless `data-theme` is set to `light` or `dark` on `:root`.
- Motion tokens: `--og-motion-duration-{instant,fast,base,slow}` (75ms, 150ms, 200ms, 300ms) and `--og-motion-ease-{standard,enter,exit}`, declared once on `:root` for every theme. See [docs/motion.md](../../docs/motion.md).
- Reduced motion: one global `prefers-reduced-motion: reduce` rule in `tokensStylesheet` collapses every motion token to `0.01ms` and caps transitions and loops. Components do not handle it themselves.
- `Button`, `TextField`, `Card`, `VisuallyHidden`: accessible components that style themselves only with tokens.
- `Skeleton` and `SkeletonGroup`: decorative loading placeholders (`line`, `block`, `circle`, `avatar` variants). A group announces loading to assistive technology once. See [docs/motion.md](../../docs/motion.md#skeleton).
- `MaterialIcon`: decorative Material Symbols glyph. Import `@offgrid/ui/material-icons.css` once at the app root; the font is bundled, nothing loads from the network.
- `EmptyState`: the message for a list or view with nothing to show, with an icon tile, a title, an optional hint and an optional button. Its texts are catalog keys (`titleTextId`, `hintTextId`, `action.textId`); the icon, its tone and size, the layout, the padding and the `role` are props with defaults.
- `FileTypeIcon`, `FileRow`, `FileCard`: a file or folder as an icon, a list row or a grid card, with selected state, an optional trailing slot and optional `onActivate`. `FileCard` takes an optional `media` slot.
- `EntityLinkList`: the links of one entity grouped by type (events, then files and folders) with a count per group, in `compact` or `full` variant. Rows take `title`, an optional `subtitle` and an optional `onActivate`; the list fetches nothing and navigates nowhere, the caller decides.
- Mobile list (`MobileListHeader`, `MobileListRow`, `MobileListGridCard`, `MobileListPinnedCard`, filters, sort, search, tag pills, status): the presentational parts of a phone folder list. Each takes catalog keys (`labels`), test ids (`testIds`) and a `renderLink` callback; the app supplies the router link and the data.
- `TrashListBody`, `SharedItemRow`: the trash rows and a shared item row, with the same props pattern.
- `MoveDialog`: the move sheet with one tree per target owner. `MentionPicker`: the `@` mention list, fed a view model of plain items.
- `fileKindFromMimeType` and the `FileKind` type: maps an IANA media type to one of nine file kinds.

Colours in `tokens` are checked against WCAG 2.2 AA contrast by `src/tokens.test.ts`.
