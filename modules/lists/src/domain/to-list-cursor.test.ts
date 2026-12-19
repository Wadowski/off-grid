// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { ListRecord } from "../types.js";
import { toListCursor } from "./to-list-cursor.js";

describe("toListCursor", () => {
  const list: ListRecord = {
    id: randomUUID(),
    ownerUserId: randomUUID(),
    ownerFamilyId: null,
    title: "Books",
    listType: "general",
    archived: false,
    deletedAt: null,
    version: 1,
    createdAt: new Date("2026-12-17T10:00:00.000Z"),
    updatedAt: new Date("2026-12-18T10:00:00.000Z"),
  };

  it("uses the title for a title sort and a timestamp for a date sort", () => {
    expect(toListCursor("title", list).sortValue).toBe("Books");
    expect(toListCursor("updatedAt", list).sortValue).toBe("2026-12-18T10:00:00.000Z");
    expect(toListCursor("createdAt", list).sortValue).toBe("2026-12-17T10:00:00.000Z");
  });
});
