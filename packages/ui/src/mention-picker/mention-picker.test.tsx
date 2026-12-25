// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { MentionPicker } from "./mention-picker.js";
import type { MentionPickerProps } from "./types.js";

const labels = {
  listLabel: "test.sort",
  resultCount: "test.itemCount",
  ambiguous: "test.untitled",
  loading: "test.loadMore",
  noOne: "test.emptyTitle",
} as const;

const testIds = { picker: "picker", list: "picker-list" };

const props = (overrides: Partial<MentionPickerProps> = {}): MentionPickerProps => ({
  labels,
  testIds,
  view: { kind: "list", items: [{ key: "u1", label: "Dora Kern", ambiguous: true }] },
  listId: "mention-list",
  labelId: "mention-label",
  activeIndex: 0,
  placement: "desktop",
  bottomOffset: "0px",
  onPick: vi.fn(),
  ...overrides,
});

describe("MentionPicker", () => {
  it("lists the people with initials and the ambiguity hint, and picks by index", () => {
    const onPick = vi.fn();
    renderWithI18n(<MentionPicker {...props({ onPick })} />);

    expect(screen.getByTestId("picker")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Dora Kern/ })).toHaveTextContent("Untitled");

    fireEvent.click(screen.getByRole("option", { name: /Dora Kern/ }));

    expect(onPick).toHaveBeenCalledWith(0);
  });

  it("shows the loading text instead of a list while people load", () => {
    renderWithI18n(<MentionPicker {...props({ view: { kind: "loading" } })} />);

    expect(screen.getByText("Load more")).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("sits below a one-line field when anchored to a field", () => {
    renderWithI18n(<MentionPicker {...props({ anchor: "field" })} />);

    expect(screen.getByTestId("picker")).toHaveStyle({ position: "absolute", left: "0px" });
    expect(screen.getByTestId("picker").style.top).toContain("100%");
  });

  it("takes its place in the layout when anchored in flow", () => {
    renderWithI18n(<MentionPicker {...props({ anchor: "flow" })} />);

    expect(screen.getByTestId("picker").style.position).toBe("");
  });

  it("renders nothing when the picker is closed", () => {
    renderWithI18n(<MentionPicker {...props({ view: { kind: "closed" } })} />);

    expect(screen.queryByTestId("picker")).toBeNull();
  });
});
