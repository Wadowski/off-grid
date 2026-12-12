// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkFilePickerStatusKind } from "../../../files/types.js";
import type { LinkPickerStatusProps } from "../../types.js";

export const toStatusProps = (
  kind: LinkFilePickerStatusKind | null,
  retry: () => Promise<void>,
): LinkPickerStatusProps | null => {
  if (kind === null) {
    return null;
  }
  if (kind === "loading") {
    return { kind: "loading" };
  }
  if (kind === "failed") {
    return { kind: "failed", textId: "linkPicker.loadFailed.file", onRetry: retry };
  }
  if (kind === "noDrives") {
    return { kind: "message", textId: "linkPicker.drives.none", testId: "link-picker-no-drives" };
  }
  if (kind === "emptySearch") {
    return {
      kind: "message",
      textId: "linkPicker.emptySearch.file",
      testId: "link-picker-empty-search",
    };
  }
  return { kind: "message", textId: "linkPicker.empty.file", testId: "link-picker-empty" };
};
