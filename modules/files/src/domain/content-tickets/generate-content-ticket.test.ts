// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { generateContentTicket } from "./generate-content-ticket.js";

describe("generateContentTicket", () => {
  it("returns a 43-character base64url value of 256 random bits", () => {
    const ticket = generateContentTicket();

    expect(ticket).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(Buffer.from(ticket, "base64url")).toHaveLength(32);
  });

  it("returns a different value each time", () => {
    expect(generateContentTicket()).not.toBe(generateContentTicket());
  });
});
