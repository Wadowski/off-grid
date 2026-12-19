// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toListQuery } from "./to-list-query.js";

const select = (view: string) => ({ view, listId: null });

describe("toListQuery", () => {
  it("sorts by updated first for all lists", () => {
    expect(toListQuery(select("all"), "", "updated")).toEqual({
      options: { sort: "updated", direction: "desc" },
    });
  });

  it("sorts by name ascending", () => {
    expect(toListQuery(select("all"), "", "title")?.options).toEqual({
      sort: "title",
      direction: "asc",
    });
  });

  it("filters by list type, personal scope and family", () => {
    expect(toListQuery(select("general"), "", "updated")?.options.listType).toBe("general");
    expect(toListQuery(select("shopping"), "", "updated")?.options.listType).toBe("shopping");
    expect(toListQuery(select("personal"), "", "updated")?.options.scope).toBe("personal");
    expect(toListQuery(select("family-f1"), "", "updated")?.options.familyId).toBe("f1");
  });

  it("asks for trashed lists in the trash", () => {
    expect(toListQuery(select("trash"), "", "updated")?.options.trashed).toBe("true");
  });

  it("sends the trimmed filter text and leaves out the sort", () => {
    expect(toListQuery(select("all"), "  boo ", "title")).toEqual({ options: { q: "boo" } });
  });

  it("has no request for a shared view or an unknown view", () => {
    expect(toListQuery(select("shared-u1"), "", "updated")).toBeNull();
    expect(toListQuery(select("nope"), "", "updated")).toBeNull();
  });
});
