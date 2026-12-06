// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { ApiError } from "@offgrid/api-client";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "./files-api.js";
import * as toastModule from "../toasts/use-toast.js";
import type { Drive, FileEntry, LinkableEvent } from "./types.js";
import { useLinkEventToFile } from "./use-link-event-to-file.js";

const EVENT_ID = "event-1" as LinkableEvent["id"];
const FILE_ID = "file-1" as FileEntry["id"];
const OTHER_FILE_ID = "file-2" as FileEntry["id"];
const FAMILY_ID = "family-1" as Drive["familyId"];
const NO_FAMILY = null;
const showToast = vi.fn();

const renderLink = (onLinked = vi.fn()) => {
  vi.spyOn(toastModule, "useToast").mockReturnValue({ showToast } as never);
  return { onLinked, ...renderHook(() => useLinkEventToFile(EVENT_ID, onLinked)) };
};

describe("useLinkEventToFile", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    showToast.mockReset();
  });

  it("creates a calendar-event to file link under the given family and reports success", async () => {
    const create = vi.spyOn(filesApi, "createEventFileLink").mockResolvedValue({} as never);
    const { result, onLinked } = renderLink();

    let linked = false;
    await act(async () => {
      linked = await result.current.link(FILE_ID, FAMILY_ID);
    });

    expect(linked).toBe(true);
    expect(create).toHaveBeenCalledWith(EVENT_ID, FILE_ID, FAMILY_ID);
    expect(showToast).toHaveBeenCalledWith({
      tone: "success",
      textId: "calendar.eventDetails.links.filePicker.linked",
    });
    expect(onLinked).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("idle");
  });

  it("ignores a second link while the first is in flight", async () => {
    let finish: () => void = () => undefined;
    const create = vi.spyOn(filesApi, "createEventFileLink").mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = () => resolve({} as never);
        }),
    );
    const { result } = renderLink();

    let first: Promise<boolean> = Promise.resolve(false);
    act(() => {
      first = result.current.link(FILE_ID, NO_FAMILY);
    });
    const second = await result.current.link(OTHER_FILE_ID, NO_FAMILY);
    finish();
    await act(() => first);

    expect(second).toBe(false);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("sets the not-found text for a refused link and never includes the file name", async () => {
    vi.spyOn(filesApi, "createEventFileLink").mockRejectedValue(
      new ApiError(404, "NOT_FOUND", "Plan.pdf is gone"),
    );
    const { result, onLinked } = renderLink();

    await act(() => result.current.link(FILE_ID, NO_FAMILY));

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.errorTextId).toBe(
      "calendar.eventDetails.links.filePicker.errors.notFound",
    );
    expect(JSON.stringify(result.current)).not.toContain("Plan.pdf");
    expect(onLinked).not.toHaveBeenCalled();
  });

  it("sets the generic text for any other failure", async () => {
    vi.spyOn(filesApi, "createEventFileLink").mockRejectedValue(new TypeError("Failed to fetch"));
    const { result } = renderLink();

    await act(() => result.current.link(FILE_ID, NO_FAMILY));

    expect(result.current.errorTextId).toBe("calendar.eventDetails.links.filePicker.errors.failed");
  });
});
