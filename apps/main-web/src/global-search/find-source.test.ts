// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { findSource } from "./find-source.js";
import type { RegisteredSearchSource } from "./types.js";

const registered = (id: RegisteredSearchSource["id"]): RegisteredSearchSource => ({
  id,
  labelTextId: id === "events" ? "shell.search.groups.events" : "shell.search.groups.files",
  load: vi.fn(),
  open: vi.fn(),
});

describe("findSource", () => {
  const sources = [registered("events"), registered("files")];

  it("returns the source registered under the id", () => {
    expect(findSource(sources, "files")).toBe(sources[1]);
  });

  it("returns undefined when no source has the id", () => {
    expect(findSource([registered("events")], "files")).toBeUndefined();
  });
});
