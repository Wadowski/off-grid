# 0047. Deferred dialog close for exit motion

- **Status:** Accepted

## Context

`Dialog` in `packages/ui` passes its `onClose` straight to the native `close` event. Every call site closes the dialog through its ref and unmounts the component in `onClose`, so the element leaves the DOM in the same frame the dialog closes. A CSS-only exit transition cannot play in that case, because the element is gone before the transition starts.

Animated open and close for dialogs is part of motion work in [ADR 0045](0045-motion-tokens-and-reduced-motion.md) and [docs/motion.md](../motion.md). Two options were weighed: keep dialogs mounted in about fifteen call sites until the exit finishes, or defer the `onClose` callback inside `Dialog` so the native dialog closes at once and only the parent's unmount waits.

The native close must stay immediate. Focus return, the modal state, the `inert` state of the page and the `close` event all depend on it, and assistive technology must never be blocked by a visual effect.

## Decision

We will keep the native dialog closing at once, and defer only the `onClose` callback. When the `close` event fires, `Dialog` reads the dialog's computed `transition-duration`. If a real duration is running, `Dialog` calls `onClose` after the dialog's `transitionend` event for `opacity`, or after a fallback timer that is the `slow` duration plus a safety margin, whichever comes first. It calls `onClose` once. If the duration is zero, or at or below the reduced-motion cap, it calls `onClose` at once.

The timing values live in `packages/ui/src/dialog/constants.ts`, and the duration is read from the `--og-motion-duration-slow` token through the computed style, so no literal duration is written in code.

We will not add a portal, an animation library, or a per-call-site change to keep dialogs mounted.

## Consequences

- Parents that unmount in `onClose` remove the dialog up to the `slow` duration (300ms) plus a margin after it closes. Parents that act in `onClose` run slightly later. Actions that must happen first are taken before `close()`, as they are today.
- `onClose` keeps its meaning: the dialog is closed and may be unmounted. The only change is its timing.
- Under reduced motion, in browsers without `transition-behavior: allow-discrete`, and in jsdom, the callback is still immediate, so existing tests and behaviour are unchanged.
- The hook adds in-process timer and listener state for the duration of one exit. It is per tab by nature and holds no shared data.
- Rollback is a revert of the hook and the `Dialog` wiring. The stylesheet can stay, because without a deferred close it only changes the entry.
