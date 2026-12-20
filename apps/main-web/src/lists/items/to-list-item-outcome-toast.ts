// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemWriteOutcome } from "./types.js";

export const toListItemOutcomeToast = (
  outcome: ListItemWriteOutcome,
): {
  readonly tone: "error";
  readonly textId: "lists.items.conflict" | "lists.items.saveFailed";
} | null => {
  if (outcome === "conflict") {
    return { tone: "error", textId: "lists.items.conflict" };
  }
  if (outcome === "failed") {
    return { tone: "error", textId: "lists.items.saveFailed" };
  }
  return null;
};
