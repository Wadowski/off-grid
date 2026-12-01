// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { hashContentTicket } from "./hash-content-ticket.js";

describe("hashContentTicket", () => {
  it("returns the SHA-256 hex digest and never the ticket itself", () => {
    const ticket = "a".repeat(43);

    expect(hashContentTicket(ticket)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashContentTicket(ticket)).toBe(hashContentTicket(ticket));
    expect(hashContentTicket(ticket)).not.toContain(ticket);
  });
});
