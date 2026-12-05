// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastContext } from "../toasts/toast-context.js";
import type { ToastContextValue } from "../toasts/types.js";
import * as filesApi from "./files-api.js";
import type { Drive, FileEntry, LinkableEvent } from "./types.js";
import { useLinkFileToEvent } from "./use-link-file-to-event.js";

const FILE_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a" as FileEntry["id"];
const EVENT_ID = "5c6d7e8f-9a0b-4c1d-8e2f-3a4b5c6d7e8f" as LinkableEvent["id"];
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b" as NonNullable<Drive["familyId"]>;

const setup = (familyId: Drive["familyId"] = FAMILY_ID) => {
  const showToast = vi.fn(() => "toast-1");
  const toast: ToastContextValue = { showToast, dismissToast: vi.fn() };
  const onLinked = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ToastContext.Provider value={toast}>{children}</ToastContext.Provider>
  );
  const view = renderHook(() => useLinkFileToEvent(FILE_ID, familyId, onLinked), { wrapper });
  return { ...view, showToast, onLinked };
};

describe("useLinkFileToEvent", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("links the file with the family of its drive, shows the fixed toast and reports it", async () => {
    const create = vi.spyOn(filesApi, "createFileLink").mockResolvedValue({} as never);
    const { result, showToast, onLinked } = setup();

    let linked = false;
    await act(async () => {
      linked = await result.current.link(EVENT_ID);
    });

    expect(linked).toBe(true);
    expect(create).toHaveBeenCalledWith(FILE_ID, EVENT_ID, FAMILY_ID);
    expect(showToast).toHaveBeenCalledWith({
      tone: "success",
      textId: "files.links.picker.linked",
    });
    expect(onLinked).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("idle");
  });

  it("passes no family for a personal drive", async () => {
    const create = vi.spyOn(filesApi, "createFileLink").mockResolvedValue({} as never);
    const { result } = setup(null);

    await act(async () => {
      await result.current.link(EVENT_ID);
    });

    expect(create).toHaveBeenCalledWith(FILE_ID, EVENT_ID, null);
  });

  it.each([404, 409])("shows the fixed not-found message for a %s answer", async (status) => {
    vi.spyOn(filesApi, "createFileLink").mockRejectedValue(
      new ApiError(status, "CODE", "Dentist visit with Dr Smith"),
    );
    const { result, showToast, onLinked } = setup();

    let linked = true;
    await act(async () => {
      linked = await result.current.link(EVENT_ID);
    });

    expect(linked).toBe(false);
    expect(result.current.status).toBe("failed");
    expect(result.current.errorTextId).toBe("files.links.picker.errors.notFound");
    expect(showToast).not.toHaveBeenCalled();
    expect(onLinked).not.toHaveBeenCalled();
  });

  it("shows the generic message for any other failure and lets the person try again", async () => {
    const create = vi
      .spyOn(filesApi, "createFileLink")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({} as never);
    const { result, onLinked } = setup();

    await act(async () => {
      await result.current.link(EVENT_ID);
    });
    expect(result.current.errorTextId).toBe("files.links.picker.errors.failed");

    await act(async () => {
      await result.current.link(EVENT_ID);
    });

    expect(result.current.errorTextId).toBeNull();
    expect(create).toHaveBeenCalledTimes(2);
    expect(onLinked).toHaveBeenCalledTimes(1);
  });

  it("does not send a second request while one is running", async () => {
    let finish: () => void = () => undefined;
    const create = vi.spyOn(filesApi, "createFileLink").mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = () => resolve({} as never);
        }),
    );
    const { result } = setup();

    let first: Promise<boolean> = Promise.resolve(false);
    act(() => {
      first = result.current.link(EVENT_ID);
    });
    await act(async () => {
      await result.current.link(EVENT_ID);
    });
    await act(async () => {
      finish();
      await first;
    });

    expect(create).toHaveBeenCalledTimes(1);
  });
});
