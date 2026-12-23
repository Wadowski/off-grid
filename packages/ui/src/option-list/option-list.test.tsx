// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OptionList } from "./option-list.js";
import type { OptionListItem } from "./types.js";

const LIST_ID = "people-list";
const LABEL_ID = "people-label";

const ITEMS: readonly OptionListItem[] = [
  { key: "ben", label: "Ben" },
  { key: "dora", label: "Dora", description: "Same name as someone else. No notice is sent." },
];

const renderList = (highlightedIndex: number, onSelect = vi.fn()) =>
  render(
    <>
      <span id={LABEL_ID}>People who can see this note</span>
      <OptionList
        id={LIST_ID}
        labelledBy={LABEL_ID}
        items={ITEMS}
        highlightedIndex={highlightedIndex}
        onSelect={onSelect}
        testId="option-list"
      />
    </>,
  );

describe("OptionList", () => {
  it("shows the label content in place of the label and the trailing text in the option", () => {
    render(
      <OptionList
        id={LIST_ID}
        labelledBy={LABEL_ID}
        items={[
          { key: "milk", label: "Milk", labelContent: <mark>Oat milk</mark>, trailing: "4 uses" },
        ]}
        highlightedIndex={0}
        onSelect={vi.fn()}
      />,
    );

    const option = screen.getByRole("option");
    expect(option).toHaveTextContent("Oat milk4 uses");
    expect(option.textContent).not.toContain("Milk4");
  });

  it("renders a listbox named by its label with one option per item", () => {
    renderList(0);

    expect(
      screen.getByRole("listbox", { name: "People who can see this note" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("marks only the highlighted option as selected", () => {
    renderList(1);

    const [first, second] = screen.getAllByRole("option");
    expect(first).toHaveAttribute("aria-selected", "false");
    expect(second).toHaveAttribute("aria-selected", "true");
  });

  it("gives each option an id derived from the list id and its position", () => {
    renderList(0);

    expect(screen.getAllByRole("option")[1]).toHaveAttribute("id", `${LIST_ID}-option-1`);
  });

  it("links an option to its description", () => {
    renderList(0);

    const dora = screen.getAllByRole("option")[1];
    expect(dora).toHaveAttribute("aria-describedby", `${LIST_ID}-option-1-description`);
    expect(screen.getByText("Same name as someone else. No notice is sent.")).toHaveAttribute(
      "id",
      `${LIST_ID}-option-1-description`,
    );
  });

  it("reports the position of the option that was tapped", () => {
    const onSelect = vi.fn();
    renderList(0, onSelect);

    fireEvent.click(screen.getByText("Dora"));

    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it("prevents the pointer down so the textarea keeps focus", () => {
    renderList(0);

    const notPrevented = fireEvent.pointerDown(screen.getByText("Ben"));

    expect(notPrevented).toBe(false);
  });
});
