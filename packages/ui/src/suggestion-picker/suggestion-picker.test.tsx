// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { SuggestionPicker } from "./suggestion-picker.js";
import type { SuggestionPickerProps } from "./types.js";

const labels = {
  heading: "test.sectionHeading",
  loading: "test.loadingMore",
  resultCount: "test.resultCount",
  useCount: "test.itemCount",
  footerNote: "test.emptyHint",
  hints: [{ keyTextIds: ["test.sort"], textId: "test.retry" }],
} as const;

const testIds = { picker: "picker", list: "picker-list" };

const props = (overrides: Partial<SuggestionPickerProps> = {}): SuggestionPickerProps => ({
  labels,
  testIds,
  view: {
    kind: "list",
    items: [{ key: "Oat milk", label: "Oat milk", match: { start: 0, end: 3 }, useCount: 4 }],
  },
  listboxId: "suggestion-list",
  labelId: "suggestion-label",
  activeIndex: 0,
  placement: "desktop",
  onPick: vi.fn(),
  ...overrides,
});

describe("SuggestionPicker", () => {
  it("marks the matched part, shows the use count and picks by index", () => {
    const onPick = vi.fn();
    renderWithI18n(<SuggestionPicker {...props({ onPick })} />);

    const option = screen.getByRole("option");
    expect(option).toHaveTextContent("Oat milk");
    expect(option.querySelector("mark")).toHaveTextContent("Oat");
    expect(option).toHaveTextContent("4 items");
    expect(screen.getByRole("listbox", { name: "Section" })).toBeInTheDocument();
    expect(screen.getByText("1 results")).toBeInTheDocument();

    fireEvent.click(option);

    expect(onPick).toHaveBeenCalledWith(0);
  });

  it("shows the keyboard footer on desktop only", () => {
    const { rerender } = renderWithI18n(<SuggestionPicker {...props()} />);
    expect(screen.getByText("Items appear here.")).toBeInTheDocument();

    rerender(<SuggestionPicker {...props({ placement: "phone" })} />);

    expect(screen.queryByText("Items appear here.")).toBeNull();
  });

  it("puts the action outside the listbox", () => {
    renderWithI18n(<SuggestionPicker {...props({ action: <button>Add typed</button> })} />);

    expect(screen.getByRole("listbox")).not.toContainElement(
      screen.getByRole("button", { name: "Add typed" }),
    );
  });

  it("shows the loading text and placeholders instead of a list", () => {
    renderWithI18n(<SuggestionPicker {...props({ view: { kind: "loading" } })} />);

    expect(screen.getByText("Loading more")).toBeInTheDocument();
    expect(screen.getByTestId("suggestion-loading")).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("renders nothing when closed", () => {
    renderWithI18n(<SuggestionPicker {...props({ view: { kind: "closed" } })} />);

    expect(screen.queryByTestId("picker")).toBeNull();
  });
});
