// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as loadSharedWithMeModule from "../load-shared-with-me.js";
import type { SharedNotesGroup } from "../types.js";
import { useEditableSharedNotes } from "./use-editable-shared-notes.js";

const groups = [
  { sharedByUserId: "user-anna", sharedByDisplayName: "Anna", notes: [] },
] as unknown as SharedNotesGroup[];

describe("useEditableSharedNotes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads the notes shared with the caller", async () => {
    const load = vi.spyOn(loadSharedWithMeModule, "loadSharedWithMe").mockResolvedValue(groups);

    const { result } = renderHook(() => useEditableSharedNotes());

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.groups).toEqual(groups);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("reports a failed load and loads again on retry", async () => {
    const load = vi
      .spyOn(loadSharedWithMeModule, "loadSharedWithMe")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(groups);

    const { result } = renderHook(() => useEditableSharedNotes());
    await waitFor(() => expect(result.current.status).toBe("failed"));

    await act(() => result.current.retry());

    expect(result.current.status).toBe("ready");
    expect(result.current.groups).toEqual(groups);
    expect(load).toHaveBeenCalledTimes(2);
  });
});
