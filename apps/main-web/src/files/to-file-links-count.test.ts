// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toFileLinksCount } from "./to-file-links-count.js";
import type { FileLink, FileLinksState } from "./types.js";

const LINK = { id: "link-1" } as FileLink;

const linksState = (overrides: Partial<FileLinksState>): FileLinksState => ({
  links: [],
  status: "ready",
  errorTextId: null,
  refresh: vi.fn(() => Promise.resolve()),
  refreshQuietly: vi.fn(() => Promise.resolve()),
  ...overrides,
});

describe("toFileLinksCount", () => {
  it("counts the listed links once they are loaded", () => {
    expect(toFileLinksCount(linksState({ links: [LINK, { id: "link-2" } as FileLink] }))).toBe(2);
  });

  it("shows no count for a file with no links", () => {
    expect(toFileLinksCount(linksState({ links: [] }))).toBeNull();
  });

  it("shows no count while the links load or when they fail", () => {
    expect(toFileLinksCount(linksState({ status: "loading", links: [LINK] }))).toBeNull();
    expect(toFileLinksCount(linksState({ status: "failed", links: [LINK] }))).toBeNull();
  });
});
