// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { fileSearchQuerySchema } from "./file-search-query-schema.js";

const DRIVE_A = "11111111-1111-4111-8111-111111111111";
const DRIVE_B = "22222222-2222-4222-8222-222222222222";

describe("fileSearchQuerySchema", () => {
  it("trims the query and defaults the limit", () => {
    expect(fileSearchQuerySchema.parse({ q: "  plan " })).toEqual({
      q: "plan",
      limit: 25,
      includeFolders: false,
    });
  });

  it("reads the limit from a string and keeps the cursor", () => {
    expect(fileSearchQuerySchema.parse({ q: "plan", limit: "10", cursor: "abc" })).toEqual({
      q: "plan",
      limit: 10,
      cursor: "abc",
      includeFolders: false,
    });
  });

  it("leaves folders out unless includeFolders is true", () => {
    expect(fileSearchQuerySchema.parse({ q: "plan" }).includeFolders).toBe(false);
    expect(fileSearchQuerySchema.parse({ q: "plan", includeFolders: "false" }).includeFolders).toBe(
      false,
    );
    expect(fileSearchQuerySchema.parse({ q: "plan", includeFolders: "true" }).includeFolders).toBe(
      true,
    );
  });

  it("accepts one drive id or several repeated drive ids as a list", () => {
    expect(fileSearchQuerySchema.parse({ q: "plan", driveId: DRIVE_A }).driveId).toEqual([DRIVE_A]);
    expect(fileSearchQuerySchema.parse({ q: "plan", driveId: [DRIVE_A, DRIVE_B] }).driveId).toEqual(
      [DRIVE_A, DRIVE_B],
    );
  });

  it.each([
    { q: "" },
    { q: "   " },
    { q: "a".repeat(101) },
    { q: "plan", limit: "0" },
    { q: "plan", limit: "51" },
    { q: "plan", limit: "1.5" },
    { q: "plan", cursor: "" },
    { q: "plan", driveId: "not-a-uuid" },
    { q: "plan", driveId: Array.from({ length: 11 }, () => DRIVE_A) },
    { q: "plan", includeFolders: "yes" },
  ])("rejects %j", (input) => {
    expect(fileSearchQuerySchema.safeParse(input).success).toBe(false);
  });
});
