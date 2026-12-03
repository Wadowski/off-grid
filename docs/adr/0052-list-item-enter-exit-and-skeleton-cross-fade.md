# 0052. List item enter and exit motion, and the skeleton cross-fade

- **Status:** Accepted

## Context

Lists change while a person watches them: a file is trashed, a guest is removed, a device session ends, a notification arrives. Today the row disappears at once and a new row pops in. Loading a list swaps a skeleton for the content with no transition either. [ADR 0047](0047-deferred-dialog-close-for-exit-motion.md) built a deferred close and [ADR 0045](0045-motion-tokens-and-reduced-motion.md) built the motion tokens. The upload queue already animates its rows with the same values, but only for that one list.

[docs/motion.md](../motion.md) and [.claude/rules/motion.md](../../.claude/rules/motion.md) forbid animating layout properties in lists and tables. A removed row must collapse so that its siblings move up without a jump, which is a layout change, so that rule needs one exception.

## Decision

We will:

- animate a list item that is added after the list first rendered (`og-list-item` with `data-state="entering"`) with the upload row values: a fade and a 0.5rem rise over `base` with `enter`. Ids present on the first render never animate, so the first paint and a view toggle stay still;
- keep a removed item in the DOM as a ghost with `data-state="leaving"`, `inert` and `aria-hidden`, so assistive technology and tests see it gone at once. The ghost fades out and collapses its height over `base` with `exit`, then unmounts through `scheduleDeferredClose`. The collapse uses a CSS grid `1fr` to `0fr` on the item with an inner `overflow: hidden` wrapper, the same technique as the upload queue body. No JavaScript measures heights;
- move focus when a leaving item holds it: to the next live item's first focusable, or the previous one when the removed item was last, or to `main`. The move runs in a layout effect so it happens before `inert` removes focus;
- cross-fade a skeleton into its content in `AsyncResourceView` and the guest lists. `CrossFade` stacks both in one grid cell, so there is no layout jump. The skeleton fades out as the content fades in, both over `base`;
- put the shared logic in `packages/ui/src/exit-motion/` (`useExitingItems`, `useEnteringIds`) and `packages/ui/src/list-item/` (`ListItem`), and `packages/ui/src/cross-fade/` (`CrossFade`). Application code imports only from `@offgrid/ui`.

The layout exception is limited to the height of a leaving list item. Moved or reordered items do not animate beyond enter and exit, and siblings do not animate.

Table rows (`tr` in the file table and the trash table) and reminder rows cannot collapse with the grid technique, so they use a fade-only motion: opacity from 0 to 1 on enter and 1 to 0 on exit, both over `base`, with no translate and no height change. Focus still moves on removal. Reminder rows keep one live copy of each test id: a leaving row renders without test ids, so `focusRequest` finds the live row.

Rejected alternatives:

- An always-on CSS animation on mount: it would animate the first paint and every view toggle.
- Measuring heights in JavaScript to animate `height`: it adds a measuring loop and a reflow on every change.
- Fade-in only for the skeleton swap: the skeleton pops out and the content jumps.
- A motion library: banned by ADR 0045.

## Consequences

- The height collapse is the first layout-property animation in a list. It is limited to the leaving item, and the reviewers check long lists for jank. If it proves too costly, the leaving item can fall back to fade only, without a new decision for the enter animation.
- Ghost items keep their last data until they unmount. Callers must not treat a leaving item as live; `inert` and `aria-hidden` enforce this for people and assistive technology.
- Table rows and reminder rows fade only. They do not collapse, so the siblings jump when a row leaves. The reviewers check the table on phone widths for this jump; a follow-up decision can add a collapse if it is not acceptable.
- The list keeps its state in client memory only. It holds no shared state and no data is stored, so no instance-scoped store is needed.
- Rollback: revert the list and `CrossFade` wiring and the new rules. No data, API or schema change.
