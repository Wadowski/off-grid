// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it, vi } from "vitest";
import { scheduleDeferredClose } from "./schedule-deferred-close.js";

describe("scheduleDeferredClose", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("closes at once when there is no exit motion", () => {
    const onClose = vi.fn();

    scheduleDeferredClose(document.createElement("section"), onClose, 0);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes after the exit duration plus a margin when the exit has motion", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    scheduleDeferredClose(document.createElement("section"), onClose, 200);

    vi.advanceTimersByTime(299);
    expect(onClose).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close when cancelled before the exit ends", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const cancel = scheduleDeferredClose(document.createElement("section"), onClose, 200);

    cancel();
    vi.advanceTimersByTime(1000);

    expect(onClose).not.toHaveBeenCalled();
  });
});
