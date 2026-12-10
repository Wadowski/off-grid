// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../../test-support/json-response.js";
import { useEventLinks } from "./use-event-links.js";

const EVENT_ID = "b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e";
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useEventLinks", () => {
  it("asks for the calendar event links and sends the family header for a family calendar", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ status: 200, body: { links: [] } }));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useEventLinks(EVENT_ID, FAMILY_ID));

    await waitFor(() => expect(result.current.status).toBe("ready"));
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain(`entityType=calendar-event&entityId=${EVENT_ID}`);
    expect(new Headers(init.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });
});
