// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toContentTicketPolicy } from "./to-content-ticket-policy.js";

describe("toContentTicketPolicy", () => {
  it("makes an attachment ticket single use for 60 seconds", () => {
    expect(toContentTicketPolicy("attachment")).toEqual({ lifetimeMs: 60_000, singleUse: true });
  });

  it("makes an inline ticket reusable for five minutes", () => {
    expect(toContentTicketPolicy("inline")).toEqual({ lifetimeMs: 300_000, singleUse: false });
  });
});
