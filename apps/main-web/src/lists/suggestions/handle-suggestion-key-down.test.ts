// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { handleSuggestionKeyDown } from "./handle-suggestion-key-down.js";
import type { SuggestionKeyControls } from "./types.js";

const eventFor = (key: string) => ({ key, preventDefault: vi.fn(), stopPropagation: vi.fn() });

const controlsWith = (overrides: Partial<SuggestionKeyControls> = {}): SuggestionKeyControls => ({
  isOpen: true,
  activeIndex: 0,
  moveHighlight: vi.fn(),
  pickHighlighted: vi.fn(),
  dismiss: vi.fn(),
  ...overrides,
});

describe("handleSuggestionKeyDown", () => {
  it("closes on Escape without letting the key travel further", () => {
    const event = eventFor("Escape");
    const controls = controlsWith({ activeIndex: -1 });

    expect(handleSuggestionKeyDown(event, controls)).toBe(true);
    expect(controls.dismiss).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it("leaves Escape to the field when closed", () => {
    expect(handleSuggestionKeyDown(eventFor("Escape"), controlsWith({ isOpen: false }))).toBe(
      false,
    );
  });

  it.each([
    ["ArrowDown", 1],
    ["ArrowUp", -1],
  ])("moves the highlight with %s", (key, step) => {
    const controls = controlsWith();

    expect(handleSuggestionKeyDown(eventFor(key), controls)).toBe(true);
    expect(controls.moveHighlight).toHaveBeenCalledWith(step);
  });

  it("picks on Enter and leaves Tab alone", () => {
    const controls = controlsWith();

    expect(handleSuggestionKeyDown(eventFor("Enter"), controls)).toBe(true);
    expect(handleSuggestionKeyDown(eventFor("Tab"), controls)).toBe(false);
    expect(controls.pickHighlighted).toHaveBeenCalledTimes(1);
  });

  it("leaves Enter and arrows to the field while nothing is highlighted", () => {
    const controls = controlsWith({ activeIndex: -1 });

    expect(handleSuggestionKeyDown(eventFor("Enter"), controls)).toBe(false);
    expect(handleSuggestionKeyDown(eventFor("ArrowDown"), controls)).toBe(false);
  });
});
