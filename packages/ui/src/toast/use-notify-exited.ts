// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect } from "react";

export const useNotifyExited = (
  open: boolean,
  isRendered: boolean,
  onExited: (() => void) | undefined,
): void => {
  useEffect(() => {
    if (!open && !isRendered) {
      onExited?.();
    }
  }, [open, isRendered, onExited]);
};
