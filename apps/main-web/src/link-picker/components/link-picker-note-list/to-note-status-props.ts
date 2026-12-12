// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AsyncStatus } from "../../../async-resource/types.js";
import type { LinkPickerStatusProps } from "../../types.js";

export const toNoteStatusProps = (
  status: AsyncStatus,
  rowCount: number,
  searching: boolean,
  retry: () => Promise<void>,
): LinkPickerStatusProps | null => {
  if (status === "failed") {
    return { kind: "failed", textId: "linkPicker.loadFailed.note", onRetry: retry };
  }
  if (status === "loading") {
    return { kind: "loading" };
  }
  if (rowCount > 0) {
    return null;
  }
  if (searching) {
    return {
      kind: "message",
      textId: "linkPicker.emptySearch.note",
      testId: "link-picker-empty-search",
    };
  }
  return { kind: "message", textId: "linkPicker.empty.note", testId: "link-picker-empty" };
};
