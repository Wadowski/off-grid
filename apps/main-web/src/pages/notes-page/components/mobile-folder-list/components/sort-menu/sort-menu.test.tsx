// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NOTE_SORT_OPTIONS } from "../../../../../../notes/constants.js";
import { SortMenu } from "./sort-menu.js";

const CURRENT_OPTION = NOTE_SORT_OPTIONS[0];
const CREATED_ASC_OPTION = NOTE_SORT_OPTIONS[3];

const renderSortMenu = (onChange = vi.fn()) =>
  render(<SortMenu value={CURRENT_OPTION} onChange={onChange} />);

describe("SortMenu", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the current sort label on its single trigger, with no separate icon", () => {
    renderSortMenu();

    const trigger = screen.getByTestId("notes-sort-trigger");

    expect(trigger).toHaveTextContent("Recently updated");
    expect(trigger).toHaveAccessibleName("Recently updated");
    expect(trigger.querySelector('[data-icon="more_vert"]')).toBeNull();
    expect(trigger.querySelector('[data-icon="expand_more"]')).not.toBeNull();
  });

  it("marks the current option and passes the chosen option to onChange", () => {
    const onChange = vi.fn();
    renderSortMenu(onChange);
    fireEvent.click(screen.getByTestId("notes-sort-trigger"));

    expect(screen.getByTestId("sort-option-updated-desc")).toContainHTML("radio_button_checked");

    fireEvent.click(screen.getByTestId("sort-option-created-asc"));

    expect(onChange).toHaveBeenCalledWith(CREATED_ASC_OPTION);
  });
});
