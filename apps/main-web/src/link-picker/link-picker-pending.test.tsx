// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webCalendarClient, webRelationsClient } from "../api/web-api-client.js";
import * as filesApi from "../files/files-api.js";
import type { Drive, LinkableEvent } from "../files/types.js";
import { ToastContext } from "../toasts/toast-context.js";
import { LinkPicker } from "./link-picker.js";

const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b" as NonNullable<Drive["familyId"]>;

const DENTIST = {
  id: "e1",
  title: "Dentist",
  startsAt: "2026-11-20T09:00:00.000Z",
  isAllDay: false,
  startDate: null,
  calendarName: "Home",
  calendarColor: "blue",
} as unknown as LinkableEvent;

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  vi.spyOn(webCalendarClient, "getTimeZone").mockResolvedValue({ timeZone: "UTC", isSet: true });
  vi.spyOn(filesApi, "searchLinkableEvents").mockResolvedValue({
    events: [DENTIST],
    nextCursor: null,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
});

const renderPendingPicker = (onPick: () => void) => {
  const createLink = vi.spyOn(webRelationsClient, "createCrossEntityLink");
  render(
    <ToastContext.Provider value={{ showToast: vi.fn(() => "toast-1"), dismissToast: vi.fn() }}>
      <LinkPicker
        subject={null}
        targetTypes={["calendar-event"]}
        familyId={FAMILY_ID}
        linkedIdsByType={{ "calendar-event": new Set(), file: new Set(), note: new Set() }}
        onLinked={vi.fn()}
        onPick={onPick}
        onClose={vi.fn()}
      />
    </ToastContext.Provider>,
  );
  return { createLink };
};

describe("LinkPicker before the event is saved", () => {
  it("hands the chosen item to onPick with its label and creates no link", async () => {
    const onPick = vi.fn();
    const { createLink } = renderPendingPicker(onPick);

    fireEvent.click(await screen.findByTestId("link-picker-row-e1"));

    expect(onPick).toHaveBeenCalledWith({
      targetType: "calendar-event",
      targetId: "e1",
      familyId: FAMILY_ID,
      label: "Dentist",
    });
    expect(createLink).not.toHaveBeenCalled();
  });
});
