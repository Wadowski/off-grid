// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import type { MenuAction } from "../menu/types.js";
import { ActionSheet } from "./action-sheet.js";

const SHEET_TEST_ID = "sheet";

const openItem = (onSelect = vi.fn()): MenuAction => ({
  id: "open",
  textId: "files.entryActions.open",
  icon: "open_in_new",
  tone: "default",
  testId: "unused-open-test-id",
  onSelect,
});

const deleteItem = (onSelect = vi.fn()): MenuAction => ({
  id: "delete",
  textId: "files.entryActions.delete",
  icon: "delete",
  tone: "danger",
  testId: "unused-delete-test-id",
  onSelect,
});

const renderSheet = (items: readonly MenuAction[], onClose = vi.fn()) => {
  renderWithI18n(
    <ActionSheet
      title="files.entryActions.open"
      items={items}
      onClose={onClose}
      testId={SHEET_TEST_ID}
      itemTestId={(item) => `sheet-${item.id}`}
    />,
  );
  return onClose;
};

const sheet = () => screen.getByTestId(SHEET_TEST_ID);
const separators = () => within(sheet()).queryAllByRole("separator", { hidden: true });

describe("ActionSheet", () => {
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

  it("links the dialog to its title heading", () => {
    renderSheet([openItem()]);

    const heading = within(sheet()).getByRole("heading", { level: 2, hidden: true });
    expect(sheet()).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("renders one tabbable button per item with the given test ids", () => {
    renderSheet([openItem(), deleteItem()]);

    expect(screen.getByTestId("sheet-open")).toHaveAttribute("role", "button");
    expect(screen.getByTestId("sheet-open")).toHaveAttribute("tabindex", "0");
    expect(screen.getByTestId("sheet-delete")).toHaveAttribute("role", "button");
  });

  it("separates a danger item from the items above it", () => {
    renderSheet([openItem(), deleteItem()]);

    expect(separators()).toHaveLength(1);
  });

  it("does not separate a danger item that comes first", () => {
    renderSheet([deleteItem()]);

    expect(separators()).toHaveLength(0);
  });

  it("closes first and then runs the chosen action", () => {
    const calls: string[] = [];
    const onSelect = vi.fn(() => calls.push("select"));
    const onClose = vi.fn(() => calls.push("close"));
    renderSheet([openItem(onSelect)], onClose);

    fireEvent.click(screen.getByTestId("sheet-open"));

    expect(calls).toEqual(["close", "select"]);
  });
});
