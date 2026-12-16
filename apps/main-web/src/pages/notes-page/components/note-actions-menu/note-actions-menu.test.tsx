// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NoteActionsMenu } from "./note-actions-menu.js";

const renderMenu = (narrow: boolean, pin = vi.fn()) => {
  render(
    <NoteActionsMenu
      actionIds={["pin", "trash"]}
      handlers={{ pin }}
      triggerTestId="actions-trigger"
      narrow={narrow}
    />,
  );
  return pin;
};

describe("NoteActionsMenu", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
  });

  afterEach(() => {
    cleanup();
  });

  it("opens a menu on desktop and runs the chosen action", () => {
    const pin = renderMenu(false);

    fireEvent.click(screen.getByTestId("actions-trigger"));
    fireEvent.click(screen.getByTestId("note-action-pin"));

    expect(pin).toHaveBeenCalledTimes(1);
  });

  it("shows the phone sheet with a titled heading and tabbable action rows", () => {
    renderMenu(true);

    fireEvent.click(screen.getByTestId("actions-trigger"));
    const sheet = screen.getByTestId("note-actions-sheet");
    const heading = within(sheet).getByRole("heading", { level: 2 });

    expect(sheet).toHaveAttribute("aria-labelledby", heading.id);
    expect(screen.getByTestId("note-sheet-pin")).toHaveAttribute("tabindex", "0");
  });

  it("opens a sheet on the phone and closes it after the chosen action", () => {
    const pin = renderMenu(true);

    fireEvent.click(screen.getByTestId("actions-trigger"));
    expect(screen.getByTestId("note-actions-sheet")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("note-sheet-pin"));

    expect(pin).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("note-actions-sheet")).toBeNull();
  });

  it("renders no trigger when no action is allowed", () => {
    render(
      <NoteActionsMenu
        actionIds={["pin"]}
        handlers={{}}
        triggerTestId="actions-trigger"
        narrow={false}
      />,
    );

    expect(screen.queryByTestId("actions-trigger")).toBeNull();
  });
});
