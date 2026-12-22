// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toAssigneeSheetActions } from "./to-assignee-sheet-actions.js";

const ASSIGNEES = [
  { value: "u2", label: "Ben Kowalski" },
  { value: "u3", label: "Eva Kowalska" },
];

describe("toAssigneeSheetActions", () => {
  it("lists Unassigned first and then each person who can be assigned", () => {
    const actions = toAssigneeSheetActions(ASSIGNEES, null, vi.fn());

    expect(actions.map((action) => action.id)).toEqual(["unassigned", "u2", "u3"]);
    expect(actions[1]?.label).toBe("Ben Kowalski");
  });

  it("ticks the current assignee and leaves the others unticked", () => {
    const actions = toAssigneeSheetActions(ASSIGNEES, "u3", vi.fn());

    expect(actions.find((action) => action.id === "u3")?.icon).toBe("check");
    expect(actions.find((action) => action.id === "u2")?.icon).toBe("person");
    expect(actions.find((action) => action.id === "unassigned")?.icon).toBe("person_off");
  });

  it("passes null when Unassigned is chosen and the person's id otherwise", () => {
    const onSelect = vi.fn();
    const actions = toAssigneeSheetActions(ASSIGNEES, "u2", onSelect);

    actions.find((action) => action.id === "unassigned")?.onSelect();
    actions.find((action) => action.id === "u3")?.onSelect();

    expect(onSelect).toHaveBeenNthCalledWith(1, null);
    expect(onSelect).toHaveBeenNthCalledWith(2, "u3");
  });
});
