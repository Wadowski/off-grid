// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { EntityLinkItem } from "./types.js";
import { groupEntityLinks } from "./group-entity-links.js";

const event = (id: string): EntityLinkItem => ({ id, entityType: "calendar-event", title: id });
const file = (id: string, isFolder = false): EntityLinkItem => ({
  id,
  entityType: "file",
  isFolder,
  title: id,
});

describe("groupEntityLinks", () => {
  it("puts events before files and keeps the API order inside a group", () => {
    const groups = groupEntityLinks([file("a"), event("b"), file("c"), event("d")]);

    expect(groups.map((group) => group.entityType)).toEqual(["calendar-event", "file"]);
    expect(groups[0]?.items.map((item) => item.id)).toEqual(["b", "d"]);
    expect(groups[1]?.items.map((item) => item.id)).toEqual(["a", "c"]);
  });

  it("puts notes in their own group after files", () => {
    const note = (id: string): EntityLinkItem => ({ id, entityType: "note", title: id });
    const groups = groupEntityLinks([note("n"), file("a"), event("b")]);

    expect(groups.map((group) => group.entityType)).toEqual(["calendar-event", "file", "note"]);
    expect(groups[2]?.items.map((item) => item.id)).toEqual(["n"]);
  });

  it("puts lists in their own group after notes", () => {
    const list = (id: string): EntityLinkItem => ({ id, entityType: "list", title: id });
    const note: EntityLinkItem = { id: "n", entityType: "note", title: "n" };
    const groups = groupEntityLinks([list("l"), note, event("b")]);

    expect(groups.map((group) => group.entityType)).toEqual(["calendar-event", "note", "list"]);
    expect(groups[2]?.items.map((item) => item.id)).toEqual(["l"]);
  });

  it("puts a folder in the files group", () => {
    const groups = groupEntityLinks([file("folder", true), file("document")]);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.items.map((item) => item.id)).toEqual(["folder", "document"]);
  });

  it("leaves out a group with no rows", () => {
    expect(groupEntityLinks([event("only")]).map((group) => group.entityType)).toEqual([
      "calendar-event",
    ]);
  });

  it("returns no groups for an empty list", () => {
    expect(groupEntityLinks([])).toEqual([]);
  });
});
