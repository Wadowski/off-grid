// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toFilePickerStatusKind } from "./to-file-picker-status-kind.js";

describe("toFilePickerStatusKind", () => {
  it("shows the failure before anything else", () => {
    expect(toFilePickerStatusKind("failed", 3, false, false)).toBe("failed");
  });

  it("shows loading while the list is loading", () => {
    expect(toFilePickerStatusKind("loading", 0, false, false)).toBe("loading");
  });

  it("shows no status when rows exist", () => {
    expect(toFilePickerStatusKind("ready", 2, false, true)).toBeNull();
  });

  it("shows the empty search text when a search has no rows", () => {
    expect(toFilePickerStatusKind("ready", 0, true, false)).toBe("emptySearch");
  });

  it("shows no drives at the top level and an empty folder inside a drive", () => {
    expect(toFilePickerStatusKind("ready", 0, false, true)).toBe("noDrives");
    expect(toFilePickerStatusKind("ready", 0, false, false)).toBe("empty");
  });
});
