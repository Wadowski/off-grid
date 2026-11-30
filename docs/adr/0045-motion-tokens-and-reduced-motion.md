# 0045. Motion tokens and one global reduced-motion rule

- **Status:** Accepted

## Context

Motion in `packages/ui` was hard-coded in three places: the switch and its thumb (150ms ease-in-out), the progress fill (150ms ease-in-out), and the skeleton pulse (`og-pulse`, 1.5s ease-in-out infinite). Each carried its own `prefers-reduced-motion` handling: two media-query blocks in the stylesheet and a JavaScript branch in the files drop zone that read the media query through a hook. The drop zone also hard-coded a 300ms transition in its style object.

Per-component reduced-motion handling is easy to forget, and every new animated component would need to repeat it. Components still to come (OG-179, 181-185, 188, 194, 195) need one shared vocabulary of durations and easings, and a reduced-motion policy that they inherit without writing any code for it.

## Decision

We will declare motion as design tokens in `packages/ui/src/tokens.ts` under `motion`:

- durations: `instant` 75ms, `fast` 150ms, `base` 200ms, `slow` 300ms;
- easings: `standard` ease-in-out, `enter` cubic-bezier(0, 0, 0.2, 1), `exit` cubic-bezier(0.4, 0, 1, 1).

The tokens are emitted as `--og-motion-duration-*` and `--og-motion-ease-*` custom properties on `:root`, in the shared block that light, dark and `data-theme` all inherit. Components read them through `cssVar`. We will not add a JavaScript motion helper or an animation library.

We will apply reduced motion in one place, a single `prefers-reduced-motion: reduce` rule in `tokens-stylesheet.ts`. It redefines all four duration tokens to `0.01ms`, and as a safety net caps `animation-duration` and `transition-duration` at the instant token with `!important`, sets `animation-iteration-count: 1 !important`, and sets `scroll-behavior: auto` on every element. Components do not handle reduced motion themselves. The per-rule blocks and the drop zone's JavaScript branch are removed.

The switch, the switch thumb and the progress fill use `fast` with `standard`, which keeps their current 150ms timing. The file drop zone uses `slow` with `standard`, the same 300ms it uses today.

Decision D1, approved by the user: the skeleton pulse uses `slow` with `standard`, so its loop changes from 1.5s to 300ms. The loop is about five times faster than before, which makes the skeleton shimmer look quicker and busier. This is the one intentional visible change in normal-motion mode. We rejected a fifth `pulse` token, which the user declined, and a literal `1.5s`, which would sit outside the token vocabulary. If the faster pulse looks wrong in review, the fix is a follow-up decision, not a literal duration.

`pnpm check:rules` flags a hard-coded `transition` or `animation` duration on changed lines in `apps/main-web/src` and `packages/ui/src` TypeScript files. The token source files and tests are exempt. The rule is tagged `[lint]` in `.claude/rules/motion.md`.

## Consequences

- Every current and future component inherits reduced motion from one rule. Reviewers check one stylesheet, not each component.
- Under reduced motion, transitions end at once and loops run for one iteration. `animationend`-driven logic still fires, because durations are `0.01ms` rather than `0`. The skeleton pulse ends at full opacity, which matches the former static look.
- The `!important` safety net also clamps third-party and inline animations under reduced motion. This is intended.
- The skeleton pulse is visibly faster in normal motion (D1). It is the one behaviour change in this decision and should be watched in review. The quality review flagged the faster infinite loop (about 3 Hz) as a possible accessibility concern (flash rate, distraction). The user kept 300ms knowingly; a follow-up may restore a slower pulse if it proves distracting.
- The check is line-based. A duration on a different line from its `transition` key in a multi-line template string is not flagged. Reviewers and the stylesheet unit tests cover that gap.
- Guidance on which token to use, and what never animates, lives in [docs/motion.md](../motion.md). Rules for agents live in `.claude/rules/motion.md`.
- Rollback is a revert of the branch. There is no data, migration or API change.
