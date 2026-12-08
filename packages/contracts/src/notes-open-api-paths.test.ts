// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { buildOpenApiDocument } from "./build-open-api-document.js";
import { notesErrorCodeSchema } from "./notes-error-code-schema.js";
import { notesOpenApiPaths } from "./notes-open-api-paths.js";
import { notesRoutes } from "./notes-routes.js";
import { toOpenApiPath } from "./open-api-path.js";

const documented = notesOpenApiPaths as Record<
  string,
  Record<string, { operationId: string; responses: Record<string, unknown> }>
>;

const operationIdsOf = (paths: Record<string, Record<string, { operationId: string }>>) =>
  Object.values(paths).flatMap((operations) =>
    Object.values(operations).map((operation) => operation.operationId),
  );

describe("notesOpenApiPaths", () => {
  it("documents every notes route and nothing else", () => {
    const routePaths = Object.values(notesRoutes).map(toOpenApiPath).sort();

    expect(Object.keys(documented).sort()).toEqual(routePaths);
  });

  it("uses unique operation ids across the whole document", () => {
    const operationIds = operationIdsOf(buildOpenApiDocument().paths as never);

    expect(new Set(operationIds).size).toBe(operationIds.length);
  });

  it("documents 409 VERSION_CONFLICT on the note save and the checklist toggle", () => {
    expect(Object.keys(documented[toOpenApiPath(notesRoutes.note)].patch.responses)).toContain(
      "409",
    );
    expect(Object.keys(documented[toOpenApiPath(notesRoutes.noteTodo)].put.responses)).toContain(
      "409",
    );
  });

  it("answers the mention list with 200, 400, 401, 403 and 404", () => {
    expect(
      Object.keys(documented[toOpenApiPath(notesRoutes.noteMentionables)].get.responses).sort(),
    ).toEqual(["200", "400", "401", "403", "404"]);
  });

  it("answers the share picker with 200, 400 and 401 only", () => {
    expect(
      Object.keys(documented[toOpenApiPath(notesRoutes.noteShareTargets)].get.responses).sort(),
    ).toEqual(["200", "400", "401"]);
  });

  it("names only error codes that notesErrorCodeSchema defines", () => {
    const codes = new Set(
      [...JSON.stringify(notesOpenApiPaths).matchAll(/\b([A-Z][A-Z0-9_]+): /g)].map(
        (match) => match[1],
      ),
    );

    expect(codes.size).toBeGreaterThan(0);
    for (const code of codes) {
      expect(notesErrorCodeSchema.options).toContain(code);
    }
  });

  it("resolves every component reference in the document", () => {
    const document = buildOpenApiDocument();
    const components = new Set(Object.keys(document.components.schemas));
    const references = [
      ...JSON.stringify(document).matchAll(/#\/components\/schemas\/([A-Za-z0-9]+)/g),
    ];

    for (const [, name] of references) {
      expect(components.has(name), name).toBe(true);
    }
  });
});
