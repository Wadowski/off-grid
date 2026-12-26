# 0086. A slow shimmer replaces the skeleton pulse

- **Status:** Accepted

## Context

[ADR 0045](0045-motion-tokens-and-reduced-motion.md) decision D1 moved the skeleton pulse from a 1.5s loop to the `slow` token (300ms). The loop flashes about three times a second, which looks bad and was flagged in review as a possible accessibility concern. No transition duration token is meant for a loop.

## Decision

This replaces decision D1 of ADR 0045. The rest of that ADR stands.

- The skeleton shows a soft highlight that sweeps across each shape and rests, instead of fading its opacity.
- We add a loop duration group to the motion tokens, `motion.loop`, with one value, `skeleton: 1800ms`, and a `skeleton-highlight` colour for each theme.
- The highlight is a pseudo-element moved with `transform`. We rejected `background-attachment: fixed`, which would sync the band across shapes but is unreliable on iOS Safari.

## Consequences

- The skeleton is calmer and no longer flashes.
- Each shape has its own band, so a wide shape's band moves faster than a narrow one's. All start together when they mount together.
- Reduced motion still needs no component code.
- `og-pulse` remains only for the upload queue dot.
