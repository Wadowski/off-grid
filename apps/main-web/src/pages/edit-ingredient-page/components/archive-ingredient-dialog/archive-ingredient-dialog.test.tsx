// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NARROW_MEDIA_QUERY } from "../../../../constants.js";
import { ArchiveIngredientDialog } from "./archive-ingredient-dialog.js";

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalMatchMedia = window.matchMedia;

const showOnNarrowScreen = () => {
  window.matchMedia = (query: string) =>
    ({
      ...originalMatchMedia(query),
      matches: query === NARROW_MEDIA_QUERY,
    }) as MediaQueryList;
};

describe("ArchiveIngredientDialog", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
  });

  afterEach(() => {
    cleanup();
    HTMLDialogElement.prototype.showModal = originalShowModal;
    window.matchMedia = originalMatchMedia;
  });

  it("asks for confirmation in a centred dialog on a wide screen", () => {
    const onConfirm = vi.fn();
    render(<ArchiveIngredientDialog onCancel={vi.fn()} onConfirm={onConfirm} />);

    expect(screen.getByTestId("archive-ingredient-dialog")).not.toHaveClass("og-dialog-sheet");
    fireEvent.click(screen.getByTestId("archive-confirm"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("shows a bottom sheet with archive above cancel on a phone", () => {
    showOnNarrowScreen();
    render(<ArchiveIngredientDialog onCancel={vi.fn()} onConfirm={vi.fn()} />);

    expect(screen.getByTestId("archive-ingredient-dialog")).toHaveClass("og-dialog-sheet");
    expect(
      screen
        .getByTestId("archive-confirm")
        .compareDocumentPosition(screen.getByTestId("archive-cancel")),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
