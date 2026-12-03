// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { readExitDurationMs } from "../exit-motion/read-exit-duration-ms.js";
import { scheduleDeferredClose } from "../exit-motion/schedule-deferred-close.js";
import { listItemStateOf } from "./list-item-state-of.js";
import { moveFocusPastItem } from "./move-focus-past-item.js";
import { rescueFocusWhenLost } from "./rescue-focus-when-lost.js";
import type { ListItemMotion, ListItemMotionAttributes } from "./types.js";

export const useListItemMotion = (
  itemRef: RefObject<HTMLElement | null>,
  { isEntering, isExiting, onEntered, onExited }: ListItemMotion,
): ListItemMotionAttributes => {
  const latestCallbacks = useRef({ onEntered, onExited });

  useLayoutEffect(() => {
    latestCallbacks.current = { onEntered, onExited };
  });

  useLayoutEffect(() => {
    const item = itemRef.current;
    if (!isExiting || item === null) {
      return undefined;
    }
    moveFocusPastItem(item);
    return rescueFocusWhenLost(item);
  }, [isExiting, itemRef]);

  useEffect(() => {
    const item = itemRef.current;
    if (!isEntering || item === null) {
      return undefined;
    }
    const handleAnimationEnd = (event: Event): void => {
      if (event.target === item) {
        latestCallbacks.current.onEntered();
      }
    };
    item.addEventListener("animationend", handleAnimationEnd);
    return () => item.removeEventListener("animationend", handleAnimationEnd);
  }, [isEntering, itemRef]);

  useEffect(() => {
    const item = itemRef.current;
    if (!isExiting || item === null) {
      return undefined;
    }
    return scheduleDeferredClose(
      item,
      () => latestCallbacks.current.onExited(),
      readExitDurationMs(item),
    );
  }, [isExiting, itemRef]);

  return {
    "data-state": listItemStateOf(isEntering, isExiting),
    inert: isExiting || undefined,
    "aria-hidden": isExiting || undefined,
  };
};
