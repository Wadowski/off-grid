// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";

export const useNotifyExited = (
  open: boolean,
  isRendered: boolean,
  onExited: (() => void) | undefined,
): void => {
  const hasNotifiedExitRef = useRef(false);

  useEffect(() => {
    if (!open && !isRendered && !hasNotifiedExitRef.current) {
      hasNotifiedExitRef.current = true;
      onExited?.();
    }
  }, [open, isRendered, onExited]);
};
