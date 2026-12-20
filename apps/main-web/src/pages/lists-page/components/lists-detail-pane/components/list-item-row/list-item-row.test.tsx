// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { buildListItem } from "../../../../../../lists/items/test/list-item-fixtures.js";
import { ListItemRow } from "./list-item-row.js";

const handlers = () => ({
  onToggle: vi.fn(),
  onStatus: vi.fn(),
  onAssignee: vi.fn(),
  onEditText: vi.fn(),
  onTrash: vi.fn(),
});

describe("ListItemRow", () => {
  it("checks the item from its checkbox", () => {
    const rowHandlers = handlers();
    render(
      <ListItemRow item={buildListItem()} readOnly={false} assignees={[]} handlers={rowHandlers} />,
    );

    fireEvent.click(screen.getByTestId("list-item-checkbox"));

    expect(rowHandlers.onToggle).toHaveBeenCalledWith(
      expect.objectContaining({ text: "Milk" }),
      true,
    );
  });

  it("shows no checkbox change, status or menus for a read-only item", () => {
    const rowHandlers = handlers();
    render(<ListItemRow item={buildListItem()} readOnly assignees={[]} handlers={rowHandlers} />);

    expect(screen.getByTestId("list-item-checkbox")).toBeDisabled();
    expect(screen.queryByTestId("list-item-actions")).not.toBeInTheDocument();
    expect(screen.queryByTestId("list-item-status")).not.toBeInTheDocument();
  });
});
