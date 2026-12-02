// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { contentTicketRequestSchema } from "./content-ticket-request-schema.js";
import { contentTicketParamsSchema } from "./content-ticket-params-schema.js";

const versionId = "0f0e9d8c-7b6a-4f5e-8d3c-2b1a09f8e7d6";

describe("contentTicketRequestSchema", () => {
  it("accepts a disposition with an optional version", () => {
    expect(contentTicketRequestSchema.parse({ disposition: "inline" })).toEqual({
      disposition: "inline",
    });
    expect(contentTicketRequestSchema.parse({ disposition: "attachment", versionId })).toEqual({
      disposition: "attachment",
      versionId,
    });
  });

  it("refuses an unknown disposition, an unknown field and a malformed version", () => {
    expect(contentTicketRequestSchema.safeParse({ disposition: "other" }).success).toBe(false);
    expect(contentTicketRequestSchema.safeParse({ disposition: "inline", name: "x" }).success).toBe(
      false,
    );
    expect(
      contentTicketRequestSchema.safeParse({ disposition: "inline", versionId: "x" }).success,
    ).toBe(false);
  });
});

describe("contentTicketParamsSchema", () => {
  it("accepts a 43-character base64url ticket and refuses any other length or alphabet", () => {
    expect(contentTicketParamsSchema.safeParse({ ticket: "a".repeat(43) }).success).toBe(true);
    expect(contentTicketParamsSchema.safeParse({ ticket: "a".repeat(42) }).success).toBe(false);
    expect(contentTicketParamsSchema.safeParse({ ticket: "a".repeat(42) + "+" }).success).toBe(
      false,
    );
  });
});
