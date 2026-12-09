// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import { subscribeNotesChanged } from "./subscribe-notes-changed.js";

describe("notifyNotesChanged", () => {
  it("calls every subscribed listener", () => {
    const first = vi.fn();
    const second = vi.fn();
    const unsubscribeFirst = subscribeNotesChanged(first);
    const unsubscribeSecond = subscribeNotesChanged(second);
    notifyNotesChanged();
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
    unsubscribeFirst();
    unsubscribeSecond();
  });

  it("does not call a listener after it unsubscribed", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeNotesChanged(listener);
    unsubscribe();
    notifyNotesChanged();
    expect(listener).not.toHaveBeenCalled();
  });
});
