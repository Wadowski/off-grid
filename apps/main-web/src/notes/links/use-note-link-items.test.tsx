// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../../test-support/json-response.js";
import { useNoteLinkItems } from "./use-note-link-items.js";

const NOTE_ID = "b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e";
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

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useNoteLinkItems", () => {
  it("builds one row per visible link once the links are ready", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ status: 200, body: { links: [LINK] } })),
    );

    const { result } = renderHook(() => useNoteLinkItems(NOTE_ID, undefined, true), { wrapper });

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.items.map((item) => item.title)).toEqual(["Plan.pdf"]);
  });

  it("offers no removal when the note is read only", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ status: 200, body: { links: [LINK] } })),
    );

    const { result } = renderHook(() => useNoteLinkItems(NOTE_ID, undefined, false), { wrapper });

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.items[0]?.onRemove).toBeUndefined();
  });

  it("holds the link chosen for removal until it is cancelled", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ status: 200, body: { links: [LINK] } })),
    );
    const { result } = renderHook(() => useNoteLinkItems(NOTE_ID, undefined, true), { wrapper });
    await waitFor(() => expect(result.current.status).toBe("ready"));

    act(() => result.current.items[0]?.onRemove?.());
    expect(result.current.removeTarget).toEqual({ id: LINK.id, title: "Plan.pdf" });

    act(() => result.current.cancelRemove());
    expect(result.current.removeTarget).toBeNull();
  });
});
