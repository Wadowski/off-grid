// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../../test-support/json-response.js";
import { notifyEventsChanged } from "../notify-events-changed.js";
import { useEventLinks } from "./use-event-links.js";

const EVENT_ID = "b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e";
const FILE_ID = "3d6f1a2b-5c4e-4f7a-8b9c-0d1e2f3a4b5c";
const DRIVE_ID = "8a9b0c1d-2e3f-4a5b-9c6d-7e8f9a0b1c2d";
const LINK_ID = "e4f5a6b7-c8d9-4e0f-9a1b-3c4d5e6f7081";

const FILE_LINK = {
  id: LINK_ID,
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType: "file",
  targetId: FILE_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  canRemove: true,
  title: "Plan.pdf",
  end: { type: "file", id: FILE_ID, title: "Plan.pdf", isFolder: false, driveId: DRIVE_ID },
};

const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b";
const OTHER_EVENT_ID = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";

const linksResponse = (links: unknown[]) => jsonResponse({ status: 200, body: { links } });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useEventLinks", () => {
  it("loads the links of the event and reports ready", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => linksResponse([FILE_LINK])),
    );

    const { result } = renderHook(() => useEventLinks(EVENT_ID, undefined));

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.links).toEqual([FILE_LINK]);
  });

  it("asks for the calendar event links and sends the family header for a family calendar", async () => {
    const fetchMock = vi.fn(async () => linksResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    renderHook(() => useEventLinks(EVENT_ID, FAMILY_ID));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain(`entityType=calendar-event&entityId=${EVENT_ID}`);
    expect(new Headers(init.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("reports failure when the links cannot be loaded", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ status: 500, body: { code: "INTERNAL", message: "boom" } })),
    );

    const { result } = renderHook(() => useEventLinks(EVENT_ID, undefined));

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.links).toEqual([]);
  });

  it("loads again when retried after a failure", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ status: 500, body: { code: "INTERNAL", message: "boom" } }),
      )
      .mockResolvedValueOnce(linksResponse([FILE_LINK]));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useEventLinks(EVENT_ID, undefined));
    await waitFor(() => expect(result.current.status).toBe("failed"));

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.links).toHaveLength(1);
  });

  it("reloads after a link without showing the loading state again", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(linksResponse([]))
      .mockResolvedValueOnce(linksResponse([FILE_LINK]));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useEventLinks(EVENT_ID, undefined));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    act(() => result.current.reload());

    expect(result.current.status).toBe("ready");
    await waitFor(() => expect(result.current.links).toEqual([FILE_LINK]));
    expect(result.current.status).toBe("ready");
  });

  it("loads again when an event changes", async () => {
    const fetchMock = vi.fn(async () => linksResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    renderHook(() => useEventLinks(EVENT_ID, undefined));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    act(() => notifyEventsChanged());

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("waits without loading while the event is not known yet", () => {
    const fetchMock = vi.fn(async () => linksResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useEventLinks(undefined, undefined));

    expect(result.current.status).toBe("loading");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ignores a response for an event the hook no longer shows", async () => {
    let resolveFirst: ((response: Response) => void) | undefined;
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockResolvedValueOnce(linksResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(
      ({ eventId }: { eventId: string }) => useEventLinks(eventId, undefined),
      { initialProps: { eventId: EVENT_ID } },
    );
    rerender({ eventId: OTHER_EVENT_ID });
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await act(async () => {
      resolveFirst?.(linksResponse([FILE_LINK]));
    });

    expect(result.current.links).toEqual([]);
  });
});
