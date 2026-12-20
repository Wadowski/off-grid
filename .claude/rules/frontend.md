---
paths:
  - "apps/main-web/**"
  - "packages/ui/**"
---

# Frontend rules

- DO use the shared components from `packages/ui` before writing a native element or a custom one. For example, use `Button` instead of a raw `<button>`, `TextField` instead of a raw `<input>`, and `VisuallyHidden` for a label that only assistive technology should read. DON'T write a raw HTML element or a new component in `apps/main-web` when `packages/ui` already has one that fits. If a shared component lacks a variant or prop you need, extend it in `packages/ui` rather than working around it.
- DO use design tokens from `packages/ui` for colour, spacing and type.
- DO meet WCAG 2.2 AA.
- DO send every user-facing string through the i18n catalogs, and render it with `Text` from `packages/ui`. A static string takes `textId` (a catalog key, checked by the typecheck), for example `<Text variant="heading" textId="families.heading" />`. A dynamic value takes `value`, for example `<Text variant="body" value={family.name} />`. DON'T put text directly between tags or in a prop such as `label` or `error` without `Text`. Use `t` only for attributes such as `aria-label`, which `Text` cannot render. DON'T call `t(...)` inside a `Text` value (for example `value={t("x")}` or `value={name ?? t("x")}`). Pass the key with `textId` and the variables with `values`, for example `<Text variant="caption" textId="calendar.guests.selectedCount" values={{ count }} />`. When a fallback is needed, render a second `Text` with its own `textId` instead, as `GuestName` does.
- DO group components by kind under `src/`: `pages/<name>/` for a route screen, `forms/<name>/` for a form, `lists/<name>/` for a list, `layouts/<name>/` for a shell, and `errors/<name>/` for an error view. A component that is part of another component lives in a `components/<name>/` folder inside its parent's folder. The same grouping applies to `packages/ui`, where each component has its own folder.
- DO give each component its own folder with the component file, plus `styles.ts` and `types.ts` when it has any. Test files sit beside the component they test.
- DO split a component into smaller components when it renders more than one concern, so that each file reads on its own.
- DON'T declare style objects in a component file. Put them in `styles.ts` in the same folder and import them.
- DON'T declare a props type or any other type in a component file. Put it in `types.ts` in the same folder and import it.
- DO give interactive elements stable `data-testid` names in kebab-case.
- DO write React components as arrow functions assigned to a `const`, such as `export const Button = (...) => {...}`. DON'T use `function` declarations for components.
- DO make every server call through a typed method in `packages/api-client`, and call that method from `apps/main-web`. If the method does not exist yet, add it to `packages/api-client` first (and to the OpenAPI in `packages/contracts` when the route is new), then use it in the app.
- DON'T write API calls in `apps/main-web`. That means no `fetch`, no request path such as `"/calendars"` or `` `/families/${id}` ``, no HTTP method strings, and no direct use of a generic request helper for a route. A feature folder such as `calendars/` or `families/` holds the screens and hooks only, never the request code. [lint]
- DON'T parse a server response in `apps/main-web` with a contracts schema that the api-client method has not already applied. The method returns the parsed, typed result.
- DON'T hard-code colours or spacing values. [lint]
- DON'T import from `modules/` or from `packages/` other than `contracts`, `api-client`, `ui` and `units`. `web-allowed-imports` enforces this ([boundaries.md](../../docs/architecture/boundaries.md)).
- DO upload the screenshots of every changed screen to the linked Linear issue each time a UI change is pushed, following [screenshots.md](../skills/linear-issue/phases/screenshots.md). The issue must always show the current UI.
- DON'T rely on immediate consistency. Events are eventually consistent, so screens must tolerate a short delay after a change ([ADR 0002](../../docs/adr/0002-outbox-events-and-projections.md)).
