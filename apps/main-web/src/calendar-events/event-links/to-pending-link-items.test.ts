// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import type { LinkPickerPick } from "../../link-picker/types.js";
import { toPendingLinkItems } from "./to-pending-link-items.js";

const FILE_PICK: LinkPickerPick = {
  targetType: "file",
  targetId: "f1",
  familyId: null,
  label: "Plan.pdf",
};

describe("toPendingLinkItems", () => {
  it("lists each pending pick with its label and removes that pick when its row is removed", () => {
    const onRemove = vi.fn();
    const [item] = toPendingLinkItems([FILE_PICK], onRemove);

    expect(item).toMatchObject({ id: "file-f1", entityType: "file", title: "Plan.pdf" });
    item?.onRemove?.();
    expect(onRemove).toHaveBeenCalledWith(FILE_PICK);
  });

  it("lists a pending calendar event with its title and removes that pick when its row is removed", () => {
    const onRemove = vi.fn();
    const EVENT_PICK: LinkPickerPick = {
      targetType: "calendar-event",
      targetId: "e1",
      familyId: null,
      label: "Dentist",
    };
    const [item] = toPendingLinkItems([EVENT_PICK], onRemove);

    expect(item).toMatchObject({
      id: "calendar-event-e1",
      entityType: "calendar-event",
      title: "Dentist",
    });
    item?.onRemove?.();
    expect(onRemove).toHaveBeenCalledWith(EVENT_PICK);
  });

  it("lists nothing when no item is pending", () => {
    expect(toPendingLinkItems([], vi.fn())).toEqual([]);
  });
});
