// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { TrashListBody } from "./trash-list-body.js";

const labels = {
  untitled: "test.untitled" as const,
  deletedOn: "test.progress" as const,
  restore: "test.retry" as const,
  deleteForGood: "test.loadMore" as const,
};

const testIds = { row: "trash-row", restore: "trash-restore", purge: "trash-purge" };

describe("TrashListBody", () => {
  it("renders one row per item and passes the item id back on restore and purge", () => {
    const onRestore = vi.fn();
    const onPurge = vi.fn();
    renderWithI18n(
      <TrashListBody
        labels={labels}
        testIds={testIds}
        items={[
          { id: "a", title: "Lasagne", deletedLabel: "Monday" },
          { id: "b", title: "Soup", deletedLabel: "Friday" },
        ]}
        busy={false}
        onRestore={onRestore}
        onPurge={onPurge}
      />,
    );

    expect(screen.getAllByTestId("trash-row")).toHaveLength(2);

    fireEvent.click(screen.getAllByTestId("trash-restore")[1]);
    fireEvent.click(screen.getAllByTestId("trash-purge")[0]);

    expect(onRestore).toHaveBeenCalledWith("b");
    expect(onPurge).toHaveBeenCalledWith("a");
  });
});
