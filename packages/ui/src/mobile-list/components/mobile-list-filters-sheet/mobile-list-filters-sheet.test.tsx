// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListFiltersSheet } from "./mobile-list-filters-sheet.js";
import type { MobileListFiltersSheetProps } from "./types.js";

const props = (
  overrides: Partial<MobileListFiltersSheetProps> = {},
): MobileListFiltersSheetProps => ({
  labels: {
    title: "test.sort",
    openTodosOnly: "test.shared",
    reset: "test.retry",
    apply: "test.loadMore",
  },
  testIds: { sheet: "sheet", openTodos: "open-todos", reset: "reset", apply: "apply" },
  initialOpenTodosOnly: false,
  onApply: vi.fn(),
  onClose: vi.fn(),
  ...overrides,
});

describe("MobileListFiltersSheet", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
  });

  it("applies the switched open-todos value", () => {
    const onApply = vi.fn();
    renderWithI18n(<MobileListFiltersSheet {...props({ onApply })} />);

    fireEvent.click(screen.getByTestId("open-todos"));
    fireEvent.click(screen.getByTestId("apply"));

    expect(onApply).toHaveBeenCalledWith(true);
  });

  it("resets the switch to off before applying", () => {
    const onApply = vi.fn();
    renderWithI18n(<MobileListFiltersSheet {...props({ initialOpenTodosOnly: true, onApply })} />);

    fireEvent.click(screen.getByTestId("reset"));
    fireEvent.click(screen.getByTestId("apply"));

    expect(onApply).toHaveBeenCalledWith(false);
  });
});
