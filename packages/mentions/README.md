# @offgrid/mentions

Purpose: parse plain `@Display Name` mentions in note and list text (ADR 0057, ADR 0066), skipping code, and select the people who are newly mentioned.
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: platform team

## Rules

- A mention is `@` at the start of a word followed by a display name, matched case-insensitively against the audience.
- Longest name wins. Names shared by two people are ignored.
- Text inside code spans and fenced code blocks is never a mention.
- The functions are pure. The module that owns the text reads the audience, stores the mention rows and publishes the events.
