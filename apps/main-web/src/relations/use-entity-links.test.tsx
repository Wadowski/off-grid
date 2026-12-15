// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../test-support/json-response.js";
import { useEntityLinks } from "./use-entity-links.js";

const NOTE_ID = "b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e";
const FILE_ID = "3d6f1a2b-5c4e-4f7a-8b9c-0d1e2f3a4b5c";
const DRIVE_ID = "8a9b0c1d-2e3f-4a5b-9c6d-7e8f9a0b1c2d";
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b";
const LINK = {
  id: "e4f5a6b7-c8d9-4e0f-9a1b-3c4d5e6f7081",
  sourceType: "note",
  sourceId: NOTE_ID,
  targetType: "file",
  targetId: FILE_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  canRemove: true,
  title: "Plan.pdf",
  end: { type: "file", id: FILE_ID, title: "Plan.pdf", isFolder: false, driveId: DRIVE_ID },
};

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const linksResponse = (links: unknown[]) => jsonResponse({ status: 200, body: { links } });

afterEach(() => {
  listeners.clear();
  vi.unstubAllGlobals();
});

describe("useEntityLinks", () => {
  it("loads the links of the entity and reports ready", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => linksResponse([LINK])),
    );

    const { result } = renderHook(() => useEntityLinks("note", NOTE_ID, undefined, subscribe));

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.links).toEqual([LINK]);
  });

  it("asks for the links of the entity type and sends the family header", async () => {
    const fetchMock = vi.fn(async () => linksResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    renderHook(() => useEntityLinks("note", NOTE_ID, FAMILY_ID, subscribe));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain(`entityType=note&entityId=${NOTE_ID}`);
    expect(new Headers(init.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("does not request anything while the entity id is unknown", () => {
    const fetchMock = vi.fn(async () => linksResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useEntityLinks("note", undefined, undefined, subscribe));

    expect(result.current.status).toBe("loading");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports failed and loads again on retry", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ status: 500, body: { error: "boom" } }))
      .mockResolvedValueOnce(linksResponse([LINK]));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useEntityLinks("note", NOTE_ID, undefined, subscribe));

    await waitFor(() => expect(result.current.status).toBe("failed"));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.links).toEqual([LINK]);
  });

  it("loads the links once a just-shared note becomes visible to the links list", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ status: 404, body: { error: "not found" } }))
      .mockResolvedValueOnce(linksResponse([LINK]));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useEntityLinks("note", NOTE_ID, undefined, subscribe));

    await waitFor(() => expect(result.current.status).toBe("ready"), { timeout: 3000 });
    expect(result.current.links).toEqual([LINK]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("reports failed when the links stay not found after the retries", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ status: 404, body: { error: "not found" } })),
    );

    const { result } = renderHook(() => useEntityLinks("note", NOTE_ID, undefined, subscribe));

    await waitFor(() => expect(result.current.status).toBe("failed"), { timeout: 3000 });
  });

  it("clears the links when a silent reload fails", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(linksResponse([LINK]))
      .mockResolvedValueOnce(jsonResponse({ status: 500, body: { error: "boom" } }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useEntityLinks("note", NOTE_ID, undefined, subscribe));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    act(() => result.current.reload());

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.links).toEqual([]);
  });

  it("reloads silently when the subscribed change signal fires", async () => {
    const fetchMock = vi.fn(async () => linksResponse([LINK]));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useEntityLinks("note", NOTE_ID, undefined, subscribe));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    act(() => listeners.forEach((listener) => listener()));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(result.current.status).toBe("ready");
  });
});
