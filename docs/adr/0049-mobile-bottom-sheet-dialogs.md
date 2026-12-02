# 0049. Mobile bottom sheet dialogs

- **Status:** Accepted

## Context

On a phone, the new event, delete confirmation and notifications dialogs fill the screen or float above the tab bar. The issue asks for these dialogs to rise from the bottom edge as sheets with a drag handle, which is the common pattern for short surfaces on a small screen. Motion for them follows [ADR 0045](0045-motion-tokens-and-reduced-motion.md) and [docs/motion.md](../motion.md). Closing follows [ADR 0047](0047-deferred-dialog-close-for-exit-motion.md).

Two choices had to be made. The first is where the sheet-or-centred decision lives: in JavaScript at each call site through a media query hook, or in CSS on the shared `Dialog`. The second is how a drag gesture is read: with a gesture or motion library, or with pointer events in a small hook.

## Decision

We will add a `placement` option to the existing `Dialog` in `packages/ui`, with values `"center"` (the default) and `"sheet"`. We will not add a second dialog component.

The layout and motion of a sheet live in CSS, in `tokensStylesheet`, inside the `max-width: 639px` media query, under the `og-dialog-sheet` class. At 640px and wider the class has no effect, so the dialog stays centred with no JavaScript branch and no hydration flicker. Call sites no longer pass narrow full-screen inline styles for these dialogs, because inline styles would override the sheet rules.

Dragging is a JavaScript pointer handler, `useSheetDrag`, attached only to a drag handle with `touch-action: none`. It reads the narrow breakpoint from `matchMedia` before it starts, so desktop never drags. A drag past 30% of the sheet height, or a flick faster than a set velocity over at least 10% of the height, closes the sheet. Closing first dispatches a cancelable `cancel` event and closes only if no listener prevents it, so a pending confirmation keeps the sheet open the way Escape does. Otherwise the sheet snaps back. Closing goes through the normal deferred close in ADR 0047.

The drag handle is decorative: it is `aria-hidden` and not focusable. Escape, the close control and the backdrop keep working, and the native `<dialog>` keeps focus return and `aria-labelledby`.

Because the drag path is a JavaScript pointer handler, it counts as a JavaScript motion helper under `.claude/rules/motion.md`, which asks for an ADR. This is that ADR. No motion library is added.

## Rejected options

- Choosing sheet or centred in JavaScript at each call site with `useIsNarrow`. This repeats the breakpoint in many places and causes a flicker on first paint.
- A separate `BottomSheet` component. It would duplicate the native dialog, focus and deferred-close behaviour that `Dialog` already owns.
- Dragging the whole sheet. It would fight the scrolling lists in the notifications and event dialogs, so the drag starts only on the handle.
- A gesture or motion library such as a bottom-sheet package. It adds a dependency for one gesture and goes against the motion rules.
- Swipe-up to expand. Out of scope for this change.

## Consequences

- `Dialog` gains a `placement` prop with a default of `"center"`, so existing callers are unchanged.
- The exit of a sheet ends on its `transform` transition, not on `opacity`, so `isPanelFadeEnd` accepts `transform` for a sheet. Sheets keep their opacity at 1.
- The drag gesture holds in-process state for the length of one pointer gesture. It is per tab by nature and stores no shared data.
- Rollback is a revert of the call-site commits. With `placement` defaulting to `"center"`, the `Dialog` change does nothing on its own.
