// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { handleRawKeyDown } from "./handle-raw-key-down.js";

const shortcutEvent = () => ({
  key: "k",
  metaKey: false,
  ctrlKey: true,
  preventDefault: vi.fn(),
  stopPropagation: vi.fn(),
});

describe("handleRawKeyDown", () => {
  it("consumes the link shortcut and inserts a link when editing", () => {
    const event = shortcutEvent();
    const insertLink = vi.fn();
    handleRawKeyDown(event, { readOnly: false, insertLink });
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    expect(insertLink).toHaveBeenCalledTimes(1);
  });

  it("leaves other keys alone", () => {
    const event = { ...shortcutEvent(), key: "b" };
    const insertLink = vi.fn();
    handleRawKeyDown(event, { readOnly: false, insertLink });
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(insertLink).not.toHaveBeenCalled();
  });

  it("does nothing for a note shared for viewing", () => {
    const event = shortcutEvent();
    const insertLink = vi.fn();
    handleRawKeyDown(event, { readOnly: true, insertLink });
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(insertLink).not.toHaveBeenCalled();
  });
});
