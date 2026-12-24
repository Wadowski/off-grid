// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { buildOpenApiDocument } from "./build-open-api-document.js";
import { listsOpenApiPaths } from "./lists-open-api-paths.js";
import { listsRoutes } from "./lists-routes.js";
import { toOpenApiPath } from "./open-api-path.js";

const documented = listsOpenApiPaths as Record<
  string,
  Record<string, { operationId: string; responses: Record<string, unknown> }>
>;

describe("listsOpenApiPaths", () => {
  it("documents every lists share route and nothing else", () => {
    expect(Object.keys(documented).sort()).toEqual(
      Object.values(listsRoutes).map(toOpenApiPath).sort(),
    );
  });

  it("uses unique operation ids across the whole document", () => {
    const operationIds = Object.values(buildOpenApiDocument().paths).flatMap((operations) =>
      Object.values(operations as Record<string, { operationId: string }>).map(
        (operation) => operation.operationId,
      ),
    );

    expect(new Set(operationIds).size).toBe(operationIds.length);
  });

  it("answers the share picker with 200, 400 and 401 only", () => {
    expect(
      Object.keys(documented[toOpenApiPath(listsRoutes.listShareTargets)].get.responses).sort(),
    ).toEqual(["200", "400", "401"]);
  });

  it("answers the item suggestions with 200, 400, 401 and 404", () => {
    expect(
      Object.keys(documented[toOpenApiPath(listsRoutes.listItemSuggestions)].get.responses).sort(),
    ).toEqual(["200", "400", "401", "404"]);
  });

  it("answers the mentionables with 200, 400, 401, 403 and 404", () => {
    expect(
      Object.keys(documented[toOpenApiPath(listsRoutes.listMentionables)].get.responses).sort(),
    ).toEqual(["200", "400", "401", "403", "404"]);
  });

  it("answers the shopping calendar event with 201, 400, 401, 403, 404, 422 and 502", () => {
    expect(
      Object.keys(documented[toOpenApiPath(listsRoutes.listCalendarEvent)].post.responses).sort(),
    ).toEqual(["201", "400", "401", "403", "404", "422", "502"]);
  });
});
