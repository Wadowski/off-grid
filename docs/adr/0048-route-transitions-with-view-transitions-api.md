# 0048. Route transitions with the View Transitions API

- **Status:** Accepted

## Context

Page changes in the web app are instant. Sibling pages (settings sub-pages, calendar views) and drill-down pages (a folder, a file, a breadcrumb or back link up) appear with no sense of direction, and focus stays where it was after a route change. Motion for these changes follows [ADR 0045](0045-motion-tokens-and-reduced-motion.md) and [docs/motion.md](../motion.md).

React Router 7 only supports the `viewTransition` option on navigation and `<ScrollRestoration>` under a data router (`createBrowserRouter` with `RouterProvider`). The app used `BrowserRouter`, so the router changed first.

The browser can run a page change as a same-document View Transition. Only the caller knows whether a navigation is a sibling change or a drill-down, so the kind cannot be inferred from route depth or from history direction.

## Decision

We will:

- move the app to a data router. The route tree stays the same JSX, moved to `routes.tsx` with `createRoutesFromElements`.
- use the `viewTransition` option of React Router, which calls `document.startViewTransition` when the browser supports it and changes the page at once when it does not.
- let the caller choose the kind of change. A small helper sets `data-route-motion` on the `html` element to `fade`, `slide-forward` or `slide-back` before navigating. CSS in `tokensStylesheet` reads that attribute. No motion library is added.
- animate only the `.og-shell-main` area, named `og-main` for the View Transitions API, so the header and sidebar stay still. Reduced motion is handled by the one global block in `tokensStylesheet`.
- use `<ScrollRestoration>` for scroll, and move focus to the new page's heading (or to `main` without one) on a pathname change only, in a root layout route.

## Consequences

- Browser back and forward restore scroll with no slide, because popstate has no direction hint. Only in-app links that the caller marks slide.
- The data attribute stays set after a transition until the next marked navigation. It has no effect on navigations that do not start a view transition.
- Tests that render `App` create the router on each mount, so each test starts at its own location.
- Rollback is a revert of the data router and the helper. The stylesheet rules then have no effect.
- The helper is a small JavaScript motion helper. This ADR is the decision that allows it under the motion rules.
