// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyRequest } from "fastify";
import { describe, expect, it } from "vitest";
import { rateLimitKeyOf } from "./rate-limit-key-of.js";

const requestWith = (ip: string | undefined, remoteAddress: string | undefined): FastifyRequest =>
  ({ ip, socket: { remoteAddress } }) as unknown as FastifyRequest;

describe("rateLimitKeyOf", () => {
  it("keys the request by its client address", () => {
    expect(rateLimitKeyOf(requestWith("203.0.113.7", "127.0.0.1"))).toBe("203.0.113.7");
  });

  it("falls back to the socket address when no client address is known", () => {
    expect(rateLimitKeyOf(requestWith(undefined, "127.0.0.1"))).toBe("127.0.0.1");
  });

  it("never returns an undefined key", () => {
    expect(rateLimitKeyOf(requestWith(undefined, undefined))).toBe("unknown-client");
  });
});
