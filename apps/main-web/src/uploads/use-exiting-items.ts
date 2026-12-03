// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import { mergeExitingItems } from "./merge-exiting-items.js";
import type { ExitingUploadItem, UploadItem } from "./types.js";

export const useExitingItems = (items: readonly UploadItem[]) => {
  const [rows, setRows] = useState<readonly ExitingUploadItem[]>(() =>
    mergeExitingItems([], items),
  );

  useEffect(() => {
    setRows((previous) => mergeExitingItems(previous, items));
  }, [items]);

  const removeExited = useCallback((id: UploadItem["id"]) => {
    setRows((previous) => previous.filter((row) => !(row.exiting && row.id === id)));
  }, []);

  return { rows, removeExited };
};
