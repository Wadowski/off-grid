// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import { useNotesChanged } from "./use-notes-changed.js";

describe("useNotesChanged", () => {
  it("runs the latest callback when notes change and stops after unmount", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender, unmount } = renderHook(({ onChanged }) => useNotesChanged(onChanged), {
      initialProps: { onChanged: first },
    });
    rerender({ onChanged: second });
    notifyNotesChanged();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
    unmount();
    notifyNotesChanged();
    expect(second).toHaveBeenCalledOnce();
  });
});
