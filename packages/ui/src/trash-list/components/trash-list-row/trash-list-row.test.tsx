// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { TrashListRow } from "./trash-list-row.js";
import type { TrashListRowProps } from "./types.js";

const props = (overrides: Partial<TrashListRowProps> = {}): TrashListRowProps => ({
  labels: {
    untitled: "test.untitled",
    deletedOn: "test.progress",
    restore: "test.retry",
    deleteForGood: "test.loadMore",
  },
  testIds: { row: "trash-row", restore: "trash-restore", purge: "trash-purge" },
  title: "Lasagne",
  deletedLabel: "Monday",
  busy: false,
  onRestore: vi.fn(),
  onPurge: vi.fn(),
  ...overrides,
});

describe("TrashListRow", () => {
  it("shows the title, deleted date and the restore and purge actions", () => {
    const onRestore = vi.fn();
    const onPurge = vi.fn();
    renderWithI18n(<TrashListRow {...props({ onRestore, onPurge })} />);

    expect(screen.getByTestId("trash-row")).toHaveTextContent("Lasagne");

    fireEvent.click(screen.getByTestId("trash-restore"));
    fireEvent.click(screen.getByTestId("trash-purge"));

    expect(onRestore).toHaveBeenCalledTimes(1);
    expect(onPurge).toHaveBeenCalledTimes(1);
  });

  it("shows the untitled label and disables both actions while busy", () => {
    renderWithI18n(<TrashListRow {...props({ title: " ", busy: true })} />);

    expect(screen.getByTestId("trash-row")).toHaveTextContent("Untitled");
    expect(screen.getByTestId("trash-restore")).toBeDisabled();
    expect(screen.getByTestId("trash-purge")).toBeDisabled();
  });

  it("names the icon-only purge button when the row has an icon", () => {
    renderWithI18n(<TrashListRow {...props({ icon: "description" })} />);

    expect(screen.getByTestId("trash-purge")).toHaveAccessibleName("Load more");
  });

  it("shows no purge action when no purge handler is given", () => {
    renderWithI18n(<TrashListRow {...props({ onPurge: undefined })} />);

    expect(screen.getByTestId("trash-restore")).toBeInTheDocument();
    expect(screen.queryByTestId("trash-purge")).toBeNull();
  });
});
