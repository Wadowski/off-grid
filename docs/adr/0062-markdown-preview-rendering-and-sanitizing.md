# 0062. Markdown preview: React element rendering, no raw HTML, no images

- **Status:** Accepted

## Context

Notes hold plain markdown ([ADR 0053](0053-notes-module.md)). The web editor needs a Preview mode that shows headings, block quotes, task lists, code, lists, links, bold and italic. The content comes from other people when a note is shared, so the rendered output is untrusted input. Local mode forbids outbound network calls from the browser beyond the approved cases, and an image in a note would fetch a URL chosen by the note's author.

Options considered:

- `marked` with `DOMPurify` writes HTML through `innerHTML`. Safety then depends on a second sanitizer staying correct, and every new allowed tag widens the attack surface.
- A hand-written parser means we own every parsing and XSS bug.
- `react-markdown` with `remark-gfm` builds React elements, never parses raw HTML into the DOM by default, and supports task lists and source positions that the checklist work (OG-243) needs.

## Decision

1. We will render Preview with `react-markdown` 10.1.0 and `remark-gfm` 4.0.1, both pinned to exact versions. Both are MIT licensed.
2. Raw HTML in the markdown source is not rendered. It is skipped.
3. Only `http:`, `https:` and `mailto:` link targets are kept. Any other target, including `javascript:` and `data:`, renders as plain text. Kept links open in a new tab with `rel="noopener noreferrer"`.
4. Images are not loaded. An image renders as its alt text, so rendering a note never makes a network request.
5. We will not use `innerHTML` or `dangerouslySetInnerHTML` for notes.
6. The toolbar has no underline button. Markdown has no underline, and allowing `<u>` would require an HTML parser in the pipeline.
7. The editor keeps no draft in local storage. Unsaved edits are flushed through the normal save path on leave, blur and page hide. A failed flush at page close loses the draft; this is accepted for version one.

## Consequences

- Rendering is safe by construction for the cases listed above, and tests cover script tags, inline event handlers, iframes, `javascript:` and `data:` links, and images.
- Images in notes cannot be previewed until a later decision adds local or proxied image storage.
- The two packages add roughly the unified/remark dependency tree to the web bundle. Rollback is removing the packages and the markdown preview folder; the editor then shows Raw only.
- Future rich features (checkbox toggling, mentions) must keep the same rule: React elements only, no HTML pass-through.
