// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastContext } from "../../../../toasts/toast-context.js";
import * as filesApi from "../../../../files/files-api.js";
import type { Drive, LinkableEvent } from "../../../../files/types.js";
import { LinkFileAction } from "./link-file-action.js";

const EVENT_ID = "3c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f" as LinkableEvent["id"];
const NO_FAMILY: Drive["familyId"] = null;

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
      <LinkFileAction
        eventId={EVENT_ID}
        eventFamilyId={NO_FAMILY}
        linkedFileIds={new Set()}
        onLinked={onLinked}
      />
    </ToastContext.Provider>,
  );

describe("LinkFileAction", () => {
  it("opens the file picker from the Link item control", () => {
    renderAction();

    expect(screen.queryByTestId("link-file-picker")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("event-links-add"));

    expect(screen.getByTestId("link-file-picker")).toBeInTheDocument();
  });

  it("closes the picker and returns focus to the Link item control", async () => {
    renderAction();
    const control = screen.getByTestId("event-links-add");
    fireEvent.click(control);

    fireEvent.click(await screen.findByTestId("link-file-picker-cancel"));

    await waitFor(() => expect(screen.queryByTestId("link-file-picker")).not.toBeInTheDocument());
    expect(control).toHaveFocus();
  });
});
