// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toSaveStatus } from "./to-save-status.js";

const idle = { hasUnsavedChanges: false, inFlight: false, failed: false, conflict: false };

describe("toSaveStatus", () => {
  it("reads saved when nothing is pending", () => {
    expect(toSaveStatus(idle)).toBe("saved");
  });

  it("reads dirty when edits wait for the debounce", () => {
    expect(toSaveStatus({ ...idle, hasUnsavedChanges: true })).toBe("dirty");
  });

  it("reads saving while a request is in flight", () => {
    expect(toSaveStatus({ ...idle, hasUnsavedChanges: true, inFlight: true })).toBe("saving");
  });

  it("reads failed after a failed save", () => {
    expect(toSaveStatus({ ...idle, hasUnsavedChanges: true, failed: true })).toBe("failed");
  });

  it("reads conflict over every other state", () => {
    expect(
      toSaveStatus({ hasUnsavedChanges: true, inFlight: true, failed: true, conflict: true }),
    ).toBe("conflict");
  });
});
