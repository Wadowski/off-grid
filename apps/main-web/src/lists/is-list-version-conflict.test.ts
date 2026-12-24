// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it } from "vitest";
import { isListVersionConflict } from "./is-list-version-conflict.js";

describe("isListVersionConflict", () => {
  it("is true for a 409 with the version conflict code", () => {
    expect(isListVersionConflict(new ApiError(409, "VERSION_CONFLICT", "changed"))).toBe(true);
  });

  it("is false for a 409 with another code, another status or a plain error", () => {
    expect(isListVersionConflict(new ApiError(409, "NAME_TAKEN", "taken"))).toBe(false);
    expect(isListVersionConflict(new ApiError(500, "VERSION_CONFLICT", "changed"))).toBe(false);
    expect(isListVersionConflict(new Error("offline"))).toBe(false);
  });
});
