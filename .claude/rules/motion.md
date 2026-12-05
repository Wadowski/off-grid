---
paths:
  - "apps/main-web/**"
  - "packages/ui/**"
---

# Motion rules

Motion guideline and token table: [docs/motion.md](../../docs/motion.md). Decision: [ADR 0045](../../docs/adr/0045-motion-tokens-and-reduced-motion.md).

- DO read every transition and animation duration and easing from the `--og-motion-*` tokens through `cssVar`. [lint]
- DON'T hard-code a `transition` or `animation` duration (a literal `ms` or `s` value) outside `tokens.ts` and `tokens-stylesheet.ts`. `check:rules` enforces this on changed lines. [lint]
- DON'T declare `@keyframes` outside `packages/ui/src/tokens-stylesheet.ts`, and DON'T hard-code `cubic-bezier(` or `steps(` easing. `check:rules` enforces both. [lint]
- DON'T add per-component `prefers-reduced-motion` handling, media queries or hooks. The global rule in `tokens-stylesheet.ts` covers every component.
- DON'T animate layout properties in lists or tables, text content, focus rings, or anything essential to meaning, except the height of a leaving list item ([ADR 0052](../../docs/adr/0052-list-item-enter-exit-and-skeleton-cross-fade.md)). See [docs/motion.md](../../docs/motion.md).
- DON'T add a motion library or a JavaScript motion helper without a new ADR.
