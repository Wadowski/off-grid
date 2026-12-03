// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ExitingUploadItem, UploadItem } from "./types.js";
import { exitPositionOf } from "./exit-position-of.js";

export const mergeExitingItems = (
  previous: readonly ExitingUploadItem[],
  current: readonly UploadItem[],
): readonly ExitingUploadItem[] => {
  const currentIds = new Set(current.map((item) => item.id));
  const merged: ExitingUploadItem[] = current.map((item) => ({ ...item, exiting: false }));
  previous.forEach((row, index) => {
    if (currentIds.has(row.id)) {
      return;
    }
    merged.splice(exitPositionOf(previous, index, merged), 0, { ...row, exiting: true });
  });
  return merged;
};
