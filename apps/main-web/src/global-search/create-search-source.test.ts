// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { createSearchSource } from "./create-search-source.js";
import type { SearchNavigation, SearchResultItem, SearchSource } from "./types.js";

const toItem = (label: string): SearchResultItem => ({
  sourceId: "files",
  key: `files:${label}`,
  title: label,
  subtitle: null,
  iconKind: "event",
  target: { kind: "event", eventId: label },
});

const fakeSource = (
  search: SearchSource<string>["search"],
  open = vi.fn(),
): SearchSource<string> => ({
  id: "files",
  labelTextId: "shell.search.groups.files",
  search,
  toResultItem: toItem,
  open,
});

describe("createSearchSource", () => {
  it("keeps the id, label and open handler of the source", () => {
    const open = vi.fn();
    const registered = createSearchSource(
      fakeSource(async () => ({ items: [], hasMore: false }), open),
    );

    expect(registered.id).toBe("files");
    expect(registered.labelTextId).toBe("shell.search.groups.files");
    expect(registered.open).toBe(open);
  });

  it("loads hits mapped through toResultItem and keeps the next-page flag", async () => {
    const registered = createSearchSource(
      fakeSource(async () => ({
        items: ["Invoice", "Receipt"],
        hasMore: true,
      })),
    );

    const page = await registered.load("doc", new AbortController().signal);

    expect(page.hasMore).toBe(true);
    expect(page.items.map((item) => item.title)).toEqual(["Invoice", "Receipt"]);
    expect(page.items[0]?.key).toBe("files:Invoice");
  });

  it("passes the query and abort signal to the source search", async () => {
    const search = vi.fn(async () => ({ items: [], hasMore: false }));
    const registered = createSearchSource(fakeSource(search));
    const controller = new AbortController();

    await registered.load("doc", controller.signal);

    expect(search).toHaveBeenCalledWith("doc", controller.signal);
  });

  it("leaves navigation to the open handler untouched", () => {
    const open = vi.fn();
    const registered = createSearchSource(
      fakeSource(async () => ({ items: [], hasMore: false }), open),
    );
    const navigation: SearchNavigation = { openEvent: vi.fn(), navigateTo: vi.fn() };
    const item = toItem("Invoice");

    registered.open(item, navigation);

    expect(open).toHaveBeenCalledWith(item, navigation);
  });
});
