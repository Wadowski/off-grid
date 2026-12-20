// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toListItemOutcomeToast } from "./to-list-item-outcome-toast.js";

describe("toListItemOutcomeToast", () => {
  it("names the conflict and the failure, and stays quiet on success", () => {
    expect(toListItemOutcomeToast("conflict")).toEqual({
      tone: "error",
      textId: "lists.items.conflict",
    });
    expect(toListItemOutcomeToast("failed")).toEqual({
      tone: "error",
      textId: "lists.items.saveFailed",
    });
    expect(toListItemOutcomeToast("saved")).toBeNull();
  });
});
