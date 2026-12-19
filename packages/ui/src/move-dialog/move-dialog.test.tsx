// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { MoveDialog } from "./move-dialog.js";
import type { MoveDialogProps, MoveDialogSection } from "./types.js";

const sections: MoveDialogSection[] = [
  {
    key: "personal",
    familyName: null,
    noFolderDisabled: true,
    nodes: [],
    testIds: { group: "group-personal", noFolder: "no-folder-personal", tree: "tree-personal" },
  },
  {
    key: "family-1",
    familyName: "Home",
    noFolderDisabled: false,
    nodes: [],
    testIds: { group: "group-family-1", noFolder: "no-folder-family-1", tree: "tree-family-1" },
  },
];

const props = (overrides: Partial<MoveDialogProps> = {}): MoveDialogProps => ({
  labels: {
    personal: "test.progress",
    noFolder: "test.retry",
    folders: "test.sort",
    title: "test.title",
    hint: "test.hint",
    crossOwnerNotice: "test.notice",
    cancel: "test.loadMore",
    submit: "test.shared",
  },
  testIds: { dialog: "dialog", cancel: "cancel", submit: "submit" },
  headingId: "move-heading",
  titleValue: "Lasagne",
  narrow: false,
  dismissOnBackdropClick: true,
  sections,
  selection: null,
  showCrossOwnerNotice: false,
  canSubmit: false,
  onSelect: vi.fn(),
  onCancel: vi.fn(),
  onSubmit: vi.fn(),
  ...overrides,
});

describe("MoveDialog", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
  });

  it("reports the no-folder choice for the section that was pressed", () => {
    const onSelect = vi.fn();
    renderWithI18n(<MoveDialog {...props({ onSelect })} />);

    fireEvent.click(screen.getByTestId("no-folder-family-1"));

    expect(onSelect).toHaveBeenCalledWith("family-1", null);
  });

  it("disables submit until a target is chosen and submits on press", () => {
    const onSubmit = vi.fn();
    const { rerender } = renderWithI18n(<MoveDialog {...props({ onSubmit })} />);

    expect(screen.getByTestId("submit")).toBeDisabled();

    rerender(
      <MoveDialog
        {...props({ onSubmit, canSubmit: true, selection: { key: "family-1", folderId: null } })}
      />,
    );
    fireEvent.click(screen.getByTestId("submit"));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("shows the cross-owner notice only when asked", () => {
    const { rerender } = renderWithI18n(<MoveDialog {...props()} />);

    expect(screen.queryByText("test.notice")).toBeNull();

    rerender(<MoveDialog {...props({ showCrossOwnerNotice: true })} />);

    expect(screen.getByText("test.notice")).toBeInTheDocument();
  });
});
