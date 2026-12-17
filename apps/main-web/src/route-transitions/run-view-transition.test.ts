// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it, vi } from "vitest";
import { runViewTransition } from "./run-view-transition.js";

const originalStartViewTransition = document.startViewTransition;

const setStartViewTransition = (value: ((callback: () => void) => unknown) | undefined): void => {
  Object.defineProperty(document, "startViewTransition", { value, configurable: true });
};

describe("runViewTransition", () => {
  afterEach(() => {
    setStartViewTransition(
      originalStartViewTransition as ((callback: () => void) => unknown) | undefined,
    );
    delete document.documentElement.dataset.routeMotion;
  });

  it("sets the motion kind and runs the update inside a view transition", () => {
    const startViewTransition = vi.fn((callback: () => void) => callback());
    setStartViewTransition(startViewTransition);
    const update = vi.fn();

    runViewTransition("view-fade", update);

    expect(document.documentElement.dataset.routeMotion).toBe("view-fade");
    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("runs the update directly, once, when the browser has no view transitions", () => {
    setStartViewTransition(undefined);
    const update = vi.fn();

    runViewTransition("slide-forward", update);

    expect(document.documentElement.dataset.routeMotion).toBe("slide-forward");
    expect(update).toHaveBeenCalledTimes(1);
  });
});
