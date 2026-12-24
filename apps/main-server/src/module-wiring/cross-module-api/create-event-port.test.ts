// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyRequest } from "fastify";
import { describe, expect, it, vi } from "vitest";
import { callApiInProcess } from "./call-api-in-process.js";
import { createEventPort } from "./create-event-port.js";

vi.mock("./call-api-in-process.js", () => ({ callApiInProcess: vi.fn() }));

const create = () =>
  createEventPort({} as FastifyRequest, "6f9619ff-8b86-4d01-b42d-00c04fc964ff", {
    title: "Shopping",
    isAllDay: false,
    startsAt: "2026-11-20T09:00:00Z",
    endsAt: "2026-11-20T09:30:00Z",
  });

describe("createEventPort", () => {
  it("answers invalid when the calendar is managed by the system", async () => {
    vi.mocked(callApiInProcess).mockResolvedValue({ statusCode: 409 } as Awaited<
      ReturnType<typeof callApiInProcess>
    >);

    expect(await create()).toEqual({ outcome: "invalid" });
  });
});
