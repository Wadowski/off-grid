// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { notifyListsChanged } from "./notify-lists-changed.js";
import { restoreList } from "./restore-list.js";
import { useRestoreList } from "./use-restore-list.js";

const showToast = vi.fn();

vi.mock("../toasts/use-toast.js", () => ({
  useToast: () => ({ showToast, dismissToast: vi.fn() }),
}));
vi.mock("./notify-lists-changed.js", () => ({ notifyListsChanged: vi.fn() }));
vi.mock("./restore-list.js", () => ({ restoreList: vi.fn() }));

describe("useRestoreList", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("restores the list, tells the panes and shows the success toast", async () => {
    vi.mocked(restoreList).mockResolvedValue({} as never);
    const { result } = renderHook(() => useRestoreList());

    await act(async () => {
      await result.current.restore("l1");
    });

    expect(restoreList).toHaveBeenCalledWith("l1");
    expect(result.current.status).toBe("idle");
    expect(notifyListsChanged).toHaveBeenCalledTimes(1);
    expect(showToast).toHaveBeenCalledWith({ tone: "success", textId: "lists.trash.restored" });
  });

  it("shows an error toast and does not tell the panes when restoring fails", async () => {
    vi.mocked(restoreList).mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useRestoreList());

    await act(async () => {
      await result.current.restore("l1");
    });

    expect(result.current.status).toBe("failed");
    expect(notifyListsChanged).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith({ tone: "error", textId: "lists.trash.restoreFailed" });
  });
});
