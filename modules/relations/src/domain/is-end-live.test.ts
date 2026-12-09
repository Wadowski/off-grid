// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { LinkableContainerRow, LinkableEntityRow } from "../types.js";
import { isEndLive } from "./is-end-live.js";

const MAX_DEPTH = 5;
const CONTAINER = "00000000-0000-4000-8000-000000000001";
const PARENT = "00000000-0000-4000-8000-000000000002";

const entity = (overrides: Partial<LinkableEntityRow> = {}): LinkableEntityRow => ({
  entityId: "00000000-0000-4000-8000-0000000000aa",
  familyId: null,
  userId: null,
  title: "",
  containerId: null,
  deletedAt: null,
  linksGovernedByEnd: true,
  ...overrides,
});

const containers = (rows: Array<[string, LinkableContainerRow]>) => new Map(rows);

const row = (
  containerId: string,
  parentId: string | null,
  deletedAt: Date | null = null,
): LinkableContainerRow => ({ containerId, parentId, deletedAt });

describe("isEndLive", () => {
  it("is live when it is not trashed and has no container", () => {
    expect(isEndLive(entity(), new Map(), MAX_DEPTH)).toBe(true);
  });

  it("is not live when it is trashed", () => {
    expect(isEndLive(entity({ deletedAt: new Date() }), new Map(), MAX_DEPTH)).toBe(false);
  });

  it("is live when its container chain is live", () => {
    const rows = containers([[CONTAINER, row(CONTAINER, null)]]);
    expect(isEndLive(entity({ containerId: CONTAINER }), rows, MAX_DEPTH)).toBe(true);
  });

  it("is not live when an ancestor is trashed", () => {
    const rows = containers([
      [CONTAINER, row(CONTAINER, PARENT)],
      [PARENT, row(PARENT, null, new Date())],
    ]);
    expect(isEndLive(entity({ containerId: CONTAINER }), rows, MAX_DEPTH)).toBe(false);
  });

  it("is not live when the container row is missing", () => {
    expect(isEndLive(entity({ containerId: CONTAINER }), new Map(), MAX_DEPTH)).toBe(false);
  });
});
