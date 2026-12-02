// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { ToastRegionEntry } from "@offgrid/ui";
import { toastReducer } from "./toast-reducer.js";
import type { ToastState } from "./types.js";

const toast = (id: string): ToastRegionEntry => ({
  id,
  tone: "success",
  textId: "files.upload.toastDone",
  values: { name: id },
  durationMs: 5000,
  open: true,
});

const EMPTY: ToastState = { toasts: [] };

describe("toastReducer", () => {
  it("adds a toast to the end of the stack", () => {
    const state = toastReducer(EMPTY, { type: "added", toast: toast("a") });

    expect(state.toasts.map((entry) => entry.id)).toEqual(["a"]);
    expect(state.toasts[0]?.open).toBe(true);
  });

  it("closes the dismissed toast but keeps it until its exit has finished", () => {
    const added = toastReducer(EMPTY, { type: "added", toast: toast("a") });

    const state = toastReducer(added, { type: "dismissed", id: "a" });

    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0]?.open).toBe(false);
  });

  it("removes a toast once its exit has finished", () => {
    const added = toastReducer(EMPTY, { type: "added", toast: toast("a") });

    const state = toastReducer(added, { type: "removed", id: "a" });

    expect(state.toasts).toEqual([]);
  });

  it("keeps at most three toasts open and closes the oldest when a fourth arrives", () => {
    const state = ["a", "b", "c", "d"].reduce(
      (current, id) => toastReducer(current, { type: "added", toast: toast(id) }),
      EMPTY,
    );

    expect(state.toasts.map((entry) => [entry.id, entry.open])).toEqual([
      ["a", false],
      ["b", true],
      ["c", true],
      ["d", true],
    ]);
  });
});
