// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toPickerStatusKind } from "./to-picker-status-kind.js";

describe("toPickerStatusKind", () => {
  it("is failed when the events could not be loaded", () => {
    expect(toPickerStatusKind("failed", "ready", 0, "")).toBe("failed");
  });

  it("is loading while the events or the time zone load", () => {
    expect(toPickerStatusKind("loading", "ready", 0, "")).toBe("loading");
    expect(toPickerStatusKind("ready", "loading", 3, "")).toBe("loading");
  });

  it("has no status when there are days to show", () => {
    expect(toPickerStatusKind("ready", "ready", 2, "den")).toBeNull();
  });

  it("is empty without a search and empty search with one", () => {
    expect(toPickerStatusKind("ready", "ready", 0, "  ")).toBe("empty");
    expect(toPickerStatusKind("ready", "ready", 0, "den")).toBe("emptySearch");
  });
});
