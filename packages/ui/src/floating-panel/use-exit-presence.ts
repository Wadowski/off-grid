// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState, type RefObject } from "react";
import { readExitDurationMs } from "../exit-motion/read-exit-duration-ms.js";
import { scheduleDeferredClose } from "../exit-motion/schedule-deferred-close.js";
import { moveFocusToMainIfInside } from "./move-focus-to-main-if-inside.js";

export const useExitPresence = (
  open: boolean,
  panelRef: RefObject<HTMLElement | null>,
): boolean => {
  const [isRendered, setIsRendered] = useState(open);

  useEffect(() => {
    if (open) {
      setIsRendered(true);
      return undefined;
    }
    const panel = panelRef.current;
    if (panel === null) {
      setIsRendered(false);
      return undefined;
    }
    moveFocusToMainIfInside(panel);
    return scheduleDeferredClose(panel, () => setIsRendered(false), readExitDurationMs(panel));
  }, [open, panelRef]);

  return isRendered;
};
