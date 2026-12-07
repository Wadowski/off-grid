// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "../../files-api.js";
import type { Drive, FileLink } from "../../types.js";
import { RemoveLinkConfirmation } from "./remove-link-confirmation.js";

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;
const TARGET = { id: "link-1" as FileLink["id"], title: "Dentist" };
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b" as NonNullable<Drive["familyId"]>;

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});

afterEach(() => {
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const renderConfirmation = () => {
  const onCancel = vi.fn();
  const onRemoved = vi.fn();
  render(
    <RemoveLinkConfirmation
      target={TARGET}
      familyId={FAMILY_ID}
      onCancel={onCancel}
      onRemoved={onRemoved}
    />,
  );
  return { onCancel, onRemoved };
};

describe("RemoveLinkConfirmation", () => {
  it("removes the link with the family and reports it", async () => {
    const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
    const { onRemoved, onCancel } = renderConfirmation();

    fireEvent.click(screen.getByTestId("remove-link-confirm"));

    await waitFor(() => expect(onRemoved).toHaveBeenCalledOnce());
    expect(removeLink).toHaveBeenCalledWith("link-1", FAMILY_ID);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("calls nothing when cancelled", () => {
    const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
    const { onRemoved, onCancel } = renderConfirmation();

    fireEvent.click(screen.getByTestId("remove-link-cancel"));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(removeLink).not.toHaveBeenCalled();
    expect(onRemoved).not.toHaveBeenCalled();
  });

  it("stays open with an error when the removal fails", async () => {
    vi.spyOn(filesApi, "removeLink").mockRejectedValue(new ApiError(500, "ERROR", "boom"));
    const { onRemoved, onCancel } = renderConfirmation();

    fireEvent.click(screen.getByTestId("remove-link-confirm"));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The link could not be removed. Try again.",
    );
    expect(onRemoved).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("reports a link that is already gone as removed", async () => {
    vi.spyOn(filesApi, "removeLink").mockRejectedValue(new ApiError(404, "NOT_FOUND", "gone"));
    const { onRemoved } = renderConfirmation();

    fireEvent.click(screen.getByTestId("remove-link-confirm"));

    await waitFor(() => expect(onRemoved).toHaveBeenCalledOnce());
  });
});
