// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SearchDialog } from "./search-dialog.js";

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

const renderSearchDialog = (onClose = vi.fn()) => render(<SearchDialog onClose={onClose} />);

const searchFieldOf = (): HTMLInputElement =>
  screen.getByRole("searchbox", { name: "Search events, notes and files" }) as HTMLInputElement;

describe("SearchDialog", () => {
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
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
    vi.restoreAllMocks();
  });

  it("is a modal dialog named Search with a labelled search field", () => {
    renderSearchDialog();

    expect(screen.getByRole("dialog", { name: "Search" })).toBeInTheDocument();
    expect(searchFieldOf()).toBeInTheDocument();
  });

  it("shows the hint and no clear button while the query is empty", () => {
    renderSearchDialog();

    expect(screen.getByTestId("search-dialog-hint")).toHaveTextContent("Search across your family");
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  });

  it("hides the hint once something is typed and shows the clear button", () => {
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    expect(screen.queryByTestId("search-dialog-hint")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  });

  it("empties the query with the clear button and focuses the field again", () => {
    renderSearchDialog();
    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(searchFieldOf()).toHaveValue("");
    expect(searchFieldOf()).toHaveFocus();
    expect(screen.getByTestId("search-dialog-hint")).toBeInTheDocument();
  });

  it("closes the dialog from the close control", () => {
    renderSearchDialog();
    const closeSpy = vi.spyOn(HTMLDialogElement.prototype, "close");

    fireEvent.click(screen.getByRole("button", { name: "Close search" }));

    expect(closeSpy).toHaveBeenCalledTimes(1);
  });

  it("keeps the query out of storage and the address bar", () => {
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    const replaceStateSpy = vi.spyOn(window.history, "replaceState");
    const pushStateSpy = vi.spyOn(window.history, "pushState");
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    expect(setItemSpy).not.toHaveBeenCalled();
    expect(replaceStateSpy).not.toHaveBeenCalled();
    expect(pushStateSpy).not.toHaveBeenCalled();
    expect(window.location.search).not.toContain("dentist");
  });
});
