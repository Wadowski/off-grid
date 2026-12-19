// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import type { FastifyRequest } from "fastify";
import { callApiInProcess } from "./call-api-in-process.js";

const fakeRequest = (headers: Record<string, string>, ip = "192.168.1.20") => {
  const inject = vi.fn(async () => ({ statusCode: 201 }));
  const request = { headers, ip, server: { inject } } as unknown as FastifyRequest;
  return { request, inject };
};

describe("callApiInProcess", () => {
  it("calls the route under the api prefix on the instance the request arrived on", async () => {
    const { request, inject } = fakeRequest({});

    await callApiInProcess(request, "POST", "/links", { sourceType: "list" });

    expect(inject).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "POST",
        url: "/api/links",
        payload: { sourceType: "list" },
      }),
    );
  });

  it("forwards the caller's bearer token, family and trace id", async () => {
    const { request, inject } = fakeRequest({
      authorization: "Bearer token-value",
      "x-offgrid-family-id": "family-1",
      "x-trace-id": "trace-1",
      cookie: "session=secret",
    });

    await callApiInProcess(request, "GET", "/lists/1");

    expect(inject).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: {
          authorization: "Bearer token-value",
          "x-offgrid-family-id": "family-1",
          "x-trace-id": "trace-1",
        },
      }),
    );
  });

  it("keeps the original client address so the rate limit keys the caller", async () => {
    const { request, inject } = fakeRequest({}, "192.168.1.20");

    await callApiInProcess(request, "DELETE", "/events/1");

    expect(inject).toHaveBeenCalledWith(expect.objectContaining({ remoteAddress: "192.168.1.20" }));
  });

  it("omits headers the caller did not send", async () => {
    const { request, inject } = fakeRequest({});

    await callApiInProcess(request, "GET", "/lists/1");

    expect(inject).toHaveBeenCalledWith(expect.objectContaining({ headers: {} }));
  });
});
