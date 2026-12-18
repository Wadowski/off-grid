// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  checkSystemResourcePolicy,
  parseStoredSystemResourcePolicy,
} from "./system-resource-policy.js";

const SYSTEM_POLICY = { deletable: false, renamable: false, manualItemsAllowed: false };

describe("checkSystemResourcePolicy", () => {
  it("allows every operation on a user-made calendar with no policy", () => {
    expect(checkSystemResourcePolicy(null, "delete")).toBeNull();
    expect(checkSystemResourcePolicy(null, "rename")).toBeNull();
    expect(checkSystemResourcePolicy(null, "add-item")).toBeNull();
  });

  it("refuses delete, rename and manual add on a system calendar with the error codes", () => {
    expect(checkSystemResourcePolicy(SYSTEM_POLICY, "delete")).toBe(
      "CALENDAR_SYSTEM_RESOURCE_DELETE_FORBIDDEN",
    );
    expect(checkSystemResourcePolicy(SYSTEM_POLICY, "rename")).toBe(
      "CALENDAR_SYSTEM_RESOURCE_RENAME_FORBIDDEN",
    );
    expect(checkSystemResourcePolicy(SYSTEM_POLICY, "add-item")).toBe(
      "CALENDAR_SYSTEM_RESOURCE_MANUAL_ITEM_FORBIDDEN",
    );
  });

  it("allows an operation the policy permits", () => {
    expect(checkSystemResourcePolicy({ ...SYSTEM_POLICY, renamable: true }, "rename")).toBeNull();
  });
});

describe("parseStoredSystemResourcePolicy", () => {
  it("returns null for a user-made calendar", () => {
    expect(parseStoredSystemResourcePolicy(null)).toBeNull();
  });

  it("fails closed on corrupt stored data", () => {
    expect(parseStoredSystemResourcePolicy({ deletable: "yes" })).toEqual(SYSTEM_POLICY);
  });
});
