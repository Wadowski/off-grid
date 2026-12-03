// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { LinkableFileChainRow } from "../types.js";
import { isChainLive } from "./is-chain-live.js";

const LEAF = "leaf";
const FOLDER = "folder";
const ROOT = "root";
const CAP = 3;
const live = (parentId: string | null): LinkableFileChainRow => ({ parentId, deletedAt: null });
const trashed = (parentId: string | null): LinkableFileChainRow => ({
  parentId,
  deletedAt: new Date("2026-12-01T10:00:00.000Z"),
});

const rowsOf = (entries: Array<[string, LinkableFileChainRow]>) => new Map(entries);

describe("isChainLive", () => {
  it("is true when the file and every ancestor are live", () => {
    const rows = rowsOf([
      [LEAF, live(FOLDER)],
      [FOLDER, live(ROOT)],
      [ROOT, live(null)],
    ]);

    expect(isChainLive(rows, LEAF, CAP)).toBe(true);
  });

  it("is true for a file at the root", () => {
    expect(isChainLive(rowsOf([[ROOT, live(null)]]), ROOT, CAP)).toBe(true);
  });

  it("is false when the file itself is trashed", () => {
    const rows = rowsOf([
      [LEAF, trashed(null)],
    ]);

    expect(isChainLive(rows, LEAF, CAP)).toBe(false);
  });

  it("is false when an ancestor is trashed", () => {
    const rows = rowsOf([
      [LEAF, live(FOLDER)],
      [FOLDER, trashed(null)],
    ]);

    expect(isChainLive(rows, LEAF, CAP)).toBe(false);
  });

  it("is false when the file row is missing", () => {
    expect(isChainLive(new Map(), LEAF, CAP)).toBe(false);
  });

  it("is false when a parent row is missing", () => {
    expect(isChainLive(rowsOf([[LEAF, live(FOLDER)]]), LEAF, CAP)).toBe(false);
  });

  it("is false when the ancestors form a cycle", () => {
    const rows = rowsOf([
      [LEAF, live(FOLDER)],
      [FOLDER, live(LEAF)],
    ]);

    expect(isChainLive(rows, LEAF, CAP)).toBe(false);
  });

  it("is true when the ancestor count equals the cap", () => {
    const rows = rowsOf([
      ["a0", live("a1")],
      ["a1", live("a2")],
      ["a2", live("a3")],
      ["a3", live(null)],
    ]);

    expect(isChainLive(rows, "a0", CAP)).toBe(true);
  });

  it("is false when the ancestor count exceeds the cap", () => {
    const rows = rowsOf([
      ["a0", live("a1")],
      ["a1", live("a2")],
      ["a2", live("a3")],
      ["a3", live("a4")],
      ["a4", live(null)],
    ]);

    expect(isChainLive(rows, "a0", CAP)).toBe(false);
  });
});
