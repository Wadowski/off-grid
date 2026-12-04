// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readExitDurationMs, scheduleDeferredClose } from "@offgrid/ui";
import { useEffect, type RefObject } from "react";
import type { UploadItem } from "./types.js";

export const useRowExit = (
  rowRef: RefObject<HTMLLIElement | null>,
  exiting: boolean,
  itemId: UploadItem["id"],
  onExited: (id: UploadItem["id"]) => void,
): void => {
  useEffect(() => {
    const row = rowRef.current;
    if (!exiting || row === null) {
      return undefined;
    }
    return scheduleDeferredClose(row, () => onExited(itemId), readExitDurationMs(row));
  }, [exiting, itemId, onExited, rowRef]);
};
