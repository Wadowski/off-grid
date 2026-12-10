// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyIdSchema } from "@offgrid/contracts";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../../test-support/json-response.js";
import { notifyNotesChanged } from "../notify-notes-changed.js";
import { useNoteLinks } from "./use-note-links.js";

const NOTE_ID = "b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e";
const FAMILY_ID = familyIdSchema.parse("9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b");
const FILE_ID = "3d6f1a2b-5c4e-4f7a-8b9c-0d1e2f3a4b5c";
const DRIVE_ID = "8a9b0c1d-2e3f-4a5b-9c6d-7e8f9a0b1c2d";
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

const linksResponse = (links: unknown[]) => jsonResponse({ status: 200, body: { links } });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useNoteLinks", () => {
  it("loads the links of the note and reports ready", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => linksResponse([LINK])),
    );

    const { result } = renderHook(() => useNoteLinks(NOTE_ID, null));

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.links).toEqual([LINK]);
  });

  it("asks for the note links and sends the family header for a family note", async () => {
    const fetchMock = vi.fn(async () => linksResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    renderHook(() => useNoteLinks(NOTE_ID, FAMILY_ID));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain(`entityType=note&entityId=${NOTE_ID}`);
    expect(new Headers(init.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("reports failed when the links cannot be loaded and loads them again on retry", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ status: 500, body: { error: "boom" } }))
      .mockResolvedValueOnce(linksResponse([LINK]));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useNoteLinks(NOTE_ID, null));

    await waitFor(() => expect(result.current.status).toBe("failed"));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.links).toEqual([LINK]);
  });

  it("reloads the links when a note changes without showing the loading state", async () => {
    const fetchMock = vi.fn(async () => linksResponse([LINK]));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useNoteLinks(NOTE_ID, null));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    act(() => notifyNotesChanged());

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(result.current.status).toBe("ready");
  });
});
