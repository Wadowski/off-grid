# 0051. In-page view transitions for view switches and date steps

- **Status:** Partly superseded by 0064

## Context

[ADR 0048](0048-route-transitions-with-view-transitions-api.md) animates page changes with the View Transitions API and moves only the `og-main` area. Two kinds of change inside a page have no animation yet and need one:

- the Files list and grid toggle, which is state in local storage and not a route, so no router hook can start a transition;
- the calendar view switch and date steps. The view switch is a route change that fades the whole page, so the header and view tabs fade with the content. Date steps (Previous, Next, Today and the week strip) change the search parameter with no motion, so the direction of travel is lost.

The issue asks for the view body to move and the chrome to stay still. Motion follows [ADR 0045](0045-motion-tokens-and-reduced-motion.md) and [docs/motion.md](../motion.md). No motion library may be added.

## Decision

We will:

- name one element per page body `og-view` (`view-transition-name`). Files folder contents and the calendar view body each set it. Only one element on a page carries the name at a time;
- add three kinds to the existing `data-route-motion` vocabulary: `view-fade` (old fades out, new fades in with `base` and `standard`), `date-next` (old leaves to the left, new enters from the right) and `date-previous` (mirrored). They use the existing `og-route-*` keyframes, with `base` and the `exit` and `enter` easings. CSS for these kinds lives in `tokensStylesheet` inside the existing `@supports (view-transition-name: none)` block, and `og-view` has `animation: none` on its group so the area itself does not animate;
- add a JavaScript helper `runViewTransition(kind, update)` in `apps/main-web/src/route-transitions/run-view-transition.ts`. It sets `data-route-motion` to `kind`, then calls `document.startViewTransition` with `update` run inside `flushSync` when the browser has it, and runs `update` directly when it does not. The helper is used by the Files toggle, which has no router navigation to hang a transition on. This ADR is the decision that allows that JavaScript motion helper under [.claude/rules/motion.md](../../.claude/rules/motion.md);
- route calendar view switches and date steps through the router with `viewTransition: true`, as ADR 0048 does. The calendar view switch uses kind `view-fade` instead of the page-level `fade`, so the header and tabs stay still. Calendar date steps pick their kind with one pure function `motionKindForDateChange(currentDate, nextDate)`: a later date is `date-next`, an earlier date is `date-previous`, and the same date has no kind and no transition. Month cell selection on a phone and desktop stays instant.

Rejected alternatives:

- React's experimental `<ViewTransition>` component: an unstable API and a new dependency surface.
- CSS-only `@view-transition` rules: they only apply to cross-document navigation.
- A motion library: banned by ADR 0045.

## Consequences

- The calendar view switch no longer fades the page header and view tabs. ADR 0048 is not edited, since it is applied; this ADR narrows its calendar example. The scenario "Switching calendar views fades the page" becomes "Switching calendar views fades the view body".
- The page-level `fade` kind is still used by other sibling pages (settings), so it stays.
- Naming the view body makes it a stacking and containing block for fixed descendants. Calendar popovers and the phone day sheet are checked for clipping in review.
- A stale `data-route-motion` value is harmless: CSS only applies it during a view transition.
- The helper runs only from click handlers, so `flushSync` never runs during render.
- Rollback: revert the helper, the calendar and Files wiring and the new rules. No data, API or schema change.
