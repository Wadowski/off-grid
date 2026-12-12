// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import type { MentionPickerControls } from "../types.js";
import { handleMentionKeyDown } from "./handle-mention-key-down.js";

const keyEvent = (key: string) => ({
  key,
  metaKey: false,
  ctrlKey: false,
  preventDefault: vi.fn(),
  stopPropagation: vi.fn(),
});

const controlsOf = (overrides: Partial<MentionPickerControls> = {}): MentionPickerControls => ({
  isOpen: true,
  itemCount: 2,
  moveHighlight: vi.fn(),
  pickHighlighted: vi.fn(),
  close: vi.fn(),
  ...overrides,
});

describe("handleMentionKeyDown", () => {
  it("moves the highlight down and up and keeps the key in the textarea", () => {
    const controls = controlsOf();
    const down = keyEvent("ArrowDown");
    const up = keyEvent("ArrowUp");

    expect(handleMentionKeyDown(down, controls)).toBe(true);
    expect(handleMentionKeyDown(up, controls)).toBe(true);
    expect(controls.moveHighlight).toHaveBeenNthCalledWith(1, 1);
    expect(controls.moveHighlight).toHaveBeenNthCalledWith(2, -1);
    expect(down.preventDefault).toHaveBeenCalled();
  });

  it("picks the highlighted person on Enter and on Tab", () => {
    const controls = controlsOf();

    expect(handleMentionKeyDown(keyEvent("Enter"), controls)).toBe(true);
    expect(handleMentionKeyDown(keyEvent("Tab"), controls)).toBe(true);
    expect(controls.pickHighlighted).toHaveBeenCalledTimes(2);
  });

  it("closes on Escape without changing the text and stops the key from reaching dialogs", () => {
    const controls = controlsOf();
    const event = keyEvent("Escape");

    expect(handleMentionKeyDown(event, controls)).toBe(true);
    expect(controls.close).toHaveBeenCalledTimes(1);
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it("leaves Enter and the arrows alone when there is nothing to pick", () => {
    const controls = controlsOf({ itemCount: 0 });

    expect(handleMentionKeyDown(keyEvent("Enter"), controls)).toBe(false);
    expect(handleMentionKeyDown(keyEvent("ArrowDown"), controls)).toBe(false);
    expect(controls.pickHighlighted).not.toHaveBeenCalled();
  });

  it("still closes on Escape when the picker only shows a caption", () => {
    const controls = controlsOf({ itemCount: 0 });

    expect(handleMentionKeyDown(keyEvent("Escape"), controls)).toBe(true);
    expect(controls.close).toHaveBeenCalledTimes(1);
  });

  it("does nothing when the picker is closed", () => {
    const controls = controlsOf({ isOpen: false, itemCount: 0 });

    expect(handleMentionKeyDown(keyEvent("Escape"), controls)).toBe(false);
    expect(controls.close).not.toHaveBeenCalled();
  });
});
