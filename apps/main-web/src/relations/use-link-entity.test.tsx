// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { webRelationsClient } from "../api/web-api-client.js";
import type { Drive } from "../files/types.js";
import { ToastContext } from "../toasts/toast-context.js";
import type { ToastContextValue } from "../toasts/types.js";
import { useLinkEntity } from "./use-link-entity.js";

const FILE_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a";
const EVENT_ID = "5c6d7e8f-9a0b-4c1d-8e2f-3a4b5c6d7e8f";
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b" as NonNullable<Drive["familyId"]>;

const setup = (
  subject: { type: "file" | "calendar-event"; id: string } = { type: "file", id: FILE_ID },
) => {
  const showToast = vi.fn(() => "toast-1");
  const toast: ToastContextValue = { showToast, dismissToast: vi.fn() };
  const onLinked = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ToastContext.Provider value={toast}>{children}</ToastContext.Provider>
  );
  const view = renderHook(() => useLinkEntity(subject, onLinked), { wrapper });
  return { ...view, showToast, onLinked };
};

describe("useLinkEntity", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates the link from the subject to the target with the family header, then toasts and reports it", async () => {
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    const { result, showToast, onLinked } = setup();

    let linked = false;
    await act(async () => {
      linked = await result.current.link("calendar-event", EVENT_ID, FAMILY_ID);
    });

    expect(linked).toBe(true);
    expect(create).toHaveBeenCalledWith(
      { sourceType: "file", sourceId: FILE_ID, targetType: "calendar-event", targetId: EVENT_ID },
      FAMILY_ID,
    );
    expect(showToast).toHaveBeenCalledWith({
      tone: "success",
      textId: "linkPicker.linked.calendar-event",
    });
    expect(onLinked).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("idle");
  });

  it("uses the file toast when an event links a file", async () => {
    vi.spyOn(webRelationsClient, "createCrossEntityLink").mockResolvedValue({} as never);
    const { result, showToast } = setup({ type: "calendar-event", id: EVENT_ID });

    await act(async () => {
      await result.current.link("file", FILE_ID, FAMILY_ID);
    });

    expect(showToast).toHaveBeenCalledWith({ tone: "success", textId: "linkPicker.linked.file" });
  });

  it("passes no family header for a personal drive", async () => {
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    const { result } = setup();

    await act(async () => {
      await result.current.link("calendar-event", EVENT_ID, null);
    });

    expect(create).toHaveBeenCalledWith(expect.anything(), undefined);
  });

  it.each([404, 409])("shows the fixed not-found message for a %s answer", async (status) => {
    vi.spyOn(webRelationsClient, "createCrossEntityLink").mockRejectedValue(
      new ApiError(status, "CODE", "Dentist visit with Dr Smith"),
    );
    const { result, showToast, onLinked } = setup();

    let linked = true;
    await act(async () => {
      linked = await result.current.link("calendar-event", EVENT_ID, FAMILY_ID);
    });

    expect(linked).toBe(false);
    expect(result.current.status).toBe("failed");
    expect(result.current.errorTextId).toBe("linkPicker.errors.notFound");
    expect(showToast).not.toHaveBeenCalled();
    expect(onLinked).not.toHaveBeenCalled();
  });

  it("shows the forbidden message for a 403 answer", async () => {
    vi.spyOn(webRelationsClient, "createCrossEntityLink").mockRejectedValue(
      new ApiError(403, "FORBIDDEN", "refused"),
    );
    const { result } = setup();

    await act(async () => {
      await result.current.link("note", FILE_ID, FAMILY_ID);
    });

    expect(result.current.errorTextId).toBe("linkPicker.errors.forbidden");
  });

  it("shows the generic message for any other failure and clears it on the next try", async () => {
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({} as never);
    const { result, onLinked } = setup();

    await act(async () => {
      await result.current.link("calendar-event", EVENT_ID, FAMILY_ID);
    });
    expect(result.current.errorTextId).toBe("linkPicker.errors.failed");

    await act(async () => {
      await result.current.link("calendar-event", EVENT_ID, FAMILY_ID);
    });

    expect(result.current.errorTextId).toBeNull();
    expect(create).toHaveBeenCalledTimes(2);
    expect(onLinked).toHaveBeenCalledTimes(1);
  });

  it("does not send a second request while one is running", async () => {
    let finish: () => void = () => undefined;
    const create = vi.spyOn(webRelationsClient, "createCrossEntityLink").mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = () => resolve({} as never);
        }),
    );
    const { result } = setup();

    let first: Promise<boolean> = Promise.resolve(false);
    act(() => {
      first = result.current.link("calendar-event", EVENT_ID, FAMILY_ID);
    });
    await act(async () => {
      await result.current.link("calendar-event", EVENT_ID, FAMILY_ID);
    });
    await act(async () => {
      finish();
      await first;
    });

    expect(create).toHaveBeenCalledTimes(1);
  });
});
