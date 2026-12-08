# 0058. Global search queries each module's own search endpoint

- **Status:** Proposed

## Context

The global search dialog (Stitch "Global Search Dialog", desktop and mobile) groups results from events, notes, files and, later, lists and meals. Each source already keeps its own access rules: note shares, event guests and file trash state are enforced by the owning module. Search results must respect the same rules, and one failing source must not block the others.

Three options were considered in the architecture plan "Architecture: global search dialog (search milestone)":

| Option                                                                                         | Verdict                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fan-out from the web app: the web app calls each module's existing search endpoint in parallel | Chosen. Reuses existing endpoints. Access rules stay in one place per module. One failing source does not block the others.                                                                   |
| A `search` module with its own index, fed by events                                            | Rejected for now. It copies private content, including note bodies, and repeats every access rule (note shares, event guests, file trash). Needed later only for ranking across types or OCR. |
| A server aggregator route that calls the modules                                               | Rejected for now. It needs a new cross-module contract and saves only two requests.                                                                                                           |

## Decision

We will implement global search by fan-out. The web app calls each module's own search endpoint in parallel and groups the results in the dialog. We will not add a search module, a central index, new events or new projections.

Each source is one entry in a web source registry. Adding lists or meals later means adding one entry.

## Consequences

- Access rules stay in the owning module. Each module needs isolation tests for search.
- The web app sends one request per source per query. Switching type tabs filters on the client and does not refetch.
- Search needs server changes in the events, notes and files endpoints (past events, folder results, cross-family scope). These are tracked as separate issues.
- Search text travels in the query string. The access log in `main-web` must not record it. This is tracked as a separate privacy issue.
- Ranking across types, OCR and search inside file contents are out of scope. A search module with an index may be revisited if those are needed.
- Numbering: this record takes 0058 because 0057 is taken by the note mentions record on `main`. The plan and the issue title still say 0057; update them to 0058.
