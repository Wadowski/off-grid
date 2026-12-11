// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toNoteMenuItems } from "./to-note-menu-items.js";

describe("toNoteMenuItems", () => {
  it("keeps the action order and skips actions without a handler", () => {
    const pin = vi.fn();
    const trash = vi.fn();
    const items = toNoteMenuItems(["pin", "move", "trash"], { pin, trash });

    expect(items.map((item) => item.id)).toEqual(["pin", "trash"]);
    expect(items[1]?.tone).toBe("danger");
  });

  it("runs the handler when the item is selected", () => {
    const pin = vi.fn();
    const [item] = toNoteMenuItems(["pin"], { pin });

    item?.onSelect();

    expect(pin).toHaveBeenCalledTimes(1);
    expect(item?.testId).toBe("note-action-pin");
  });

  it("returns no items when nothing is allowed", () => {
    expect(toNoteMenuItems([], {})).toEqual([]);
  });
});
