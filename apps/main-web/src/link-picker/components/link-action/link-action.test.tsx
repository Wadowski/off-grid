// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webCalendarClient } from "../../../api/web-api-client.js";
import * as filesApi from "../../../files/files-api.js";
import { ToastContext } from "../../../toasts/toast-context.js";
import { LinkAction } from "./link-action.js";

const EVENT_ID = "3c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f";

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
  vi.spyOn(filesApi, "listDrives").mockResolvedValue([]);
  vi.spyOn(webCalendarClient, "getTimeZone").mockResolvedValue({ timeZone: "UTC", isSet: true });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
});

const renderAction = (onLinked = vi.fn()) =>
  render(
    <ToastContext.Provider value={{ showToast: vi.fn(() => "toast-1"), dismissToast: vi.fn() }}>
      <LinkAction
        testId="event-links-add"
        subject={{ type: "calendar-event", id: EVENT_ID }}
        targetTypes={["calendar-event", "note", "file"]}
        familyId={null}
        linkedIdsByType={{ "calendar-event": new Set(), file: new Set(), note: new Set() }}
        onLinked={onLinked}
      />
    </ToastContext.Provider>,
  );

describe("LinkAction", () => {
  it("shows one Link an entity control that opens the picker", () => {
    renderAction();

    expect(screen.queryByTestId("link-picker")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Link an entity" }));

    expect(screen.getByTestId("link-picker")).toBeInTheDocument();
  });

  it("closes the picker and returns focus to the control", async () => {
    renderAction();
    const control = screen.getByTestId("event-links-add");
    fireEvent.click(control);

    fireEvent.click(await screen.findByTestId("link-picker-cancel"));

    await waitFor(() => expect(screen.queryByTestId("link-picker")).not.toBeInTheDocument());
    expect(control).toHaveFocus();
  });
});
