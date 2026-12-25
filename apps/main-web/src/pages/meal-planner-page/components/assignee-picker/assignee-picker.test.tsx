// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MealPlanMember } from "../../../../food/types.js";
import { AssigneePicker } from "./assignee-picker.js";

const ME = "9a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const ANNA = "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";
const NAMELESS = "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e";

const members: MealPlanMember[] = [
  { userId: NAMELESS, displayName: null, access: "edit" },
  { userId: ANNA, displayName: "Anna", access: "edit" },
  { userId: ME, displayName: "Zofia", access: "edit" },
];

const renderPicker = (selection: Record<string, string> = {}, onChange = vi.fn()) =>
  render(
    <AssigneePicker
      members={members}
      status="ready"
      userId={ME}
      selection={selection}
      onChange={onChange}
      onRetry={vi.fn()}
    />,
  );

describe("AssigneePicker", () => {
  afterEach(cleanup);

  it("lists the person first, then the others by name", () => {
    renderPicker();

    const boxes = screen.getAllByRole("checkbox");

    expect(boxes).toHaveLength(3);
    expect(boxes[0]).toHaveAccessibleName("Zofia (you)");
    expect(boxes[1]).toHaveAccessibleName("Anna");
    expect(boxes[2]).toHaveAccessibleName("Family member");
  });

  it("asks for servings of each chosen person, starting at one", () => {
    const onChange = vi.fn();
    renderPicker({ [ANNA]: "0.5" }, onChange);

    expect(screen.getByRole("spinbutton", { name: "Servings for Anna" })).toHaveValue(0.5);
    fireEvent.click(screen.getByRole("checkbox", { name: /Zofia/ }));

    expect(onChange).toHaveBeenCalledWith(ME, "1");
  });

  it("explains servings it cannot take and has no axe violations", async () => {
    const { container } = renderPicker({ [ANNA]: "0" });

    expect(screen.getByRole("alert")).toHaveTextContent("above 0");
    expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("spinbutton")).toHaveAccessibleDescription(/above 0/);
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(results.violations).toEqual([]);
  }, 30_000);

  it("offers to retry when the members could not be loaded", () => {
    const onRetry = vi.fn();
    render(
      <AssigneePicker
        members={[]}
        status="failed"
        userId={ME}
        selection={{}}
        onChange={vi.fn()}
        onRetry={onRetry}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalled();
  });
});
