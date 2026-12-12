// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { MentionPicker } from "./mention-picker.js";
import type { MentionPickerProps } from "./types.js";

const BEN = { userId: "ben", displayName: "Ben" };
const DORA = { userId: "dora", displayName: "Dora" };

const propsOf = (overrides: Partial<MentionPickerProps> = {}): MentionPickerProps => ({
  view: {
    kind: "list",
    items: [
      { person: BEN, sharesName: false },
      { person: DORA, sharesName: true },
    ],
  },
  listId: "mention-list",
  labelId: "mention-label",
  activeIndex: 0,
  placement: "desktop",
  bottomOffset: "0",
  onPick: vi.fn(),
  ...overrides,
});

describe("MentionPicker", () => {
  it("renders nothing visible when the picker is closed", () => {
    render(<MentionPicker {...propsOf({ view: { kind: "closed" } })} />);

    expect(screen.queryByTestId("mention-picker")).not.toBeInTheDocument();
  });

  it("names the listbox with its visible label and lists one option per person", () => {
    render(<MentionPicker {...propsOf()} />);

    expect(
      screen.getByRole("listbox", { name: "People who can see this note" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("marks the highlighted person as selected", () => {
    render(<MentionPicker {...propsOf({ activeIndex: 1 })} />);

    expect(screen.getByRole("option", { name: /Dora/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: /Ben/ })).toHaveAttribute("aria-selected", "false");
  });

  it("announces the number of people found in a polite live region", () => {
    render(<MentionPicker {...propsOf()} />);

    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent("2 people found");
  });

  it("uses the singular count for one person", () => {
    render(
      <MentionPicker
        {...propsOf({ view: { kind: "list", items: [{ person: BEN, sharesName: false }] } })}
      />,
    );

    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent("1 person found");
  });

  it("shows the same-name caption on each person whose name is shared", () => {
    render(<MentionPicker {...propsOf()} />);

    expect(screen.getByText("Same name as someone else. No notice is sent.")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Dora/ })).toHaveAccessibleDescription(
      "Same name as someone else. No notice is sent.",
    );
  });

  it("picks a person by a tap or click on their row", () => {
    const onPick = vi.fn();
    render(<MentionPicker {...propsOf({ onPick })} />);

    fireEvent.click(screen.getByRole("option", { name: /Ben/ }));

    expect(onPick).toHaveBeenCalledWith(0);
  });

  it("shows the loading caption while the people load", () => {
    render(<MentionPicker {...propsOf({ view: { kind: "loading" } })} />);

    expect(screen.getByText("Loading people")).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("shows the no-one caption when nobody else can see the note", () => {
    render(<MentionPicker {...propsOf({ view: { kind: "noOne" } })} />);

    expect(screen.getByText("No one else can see this note")).toBeInTheDocument();
  });

  it("has no axe violations while the list is open", async () => {
    const { container } = render(<MentionPicker {...propsOf()} />);

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});
