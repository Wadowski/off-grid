// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useLayoutEffect, useRef } from "react";
import { readExitDurationMs } from "../exit-motion/read-exit-duration-ms.js";
import { scheduleDeferredClose } from "../exit-motion/schedule-deferred-close.js";
import { listItemStateOf } from "./list-item-state-of.js";
import { moveFocusPastItem } from "./move-focus-past-item.js";
import type { ListItemProps } from "./types.js";

export const ListItem = ({
  children,
  style,
  testId,
  isEntering,
  isExiting,
  onEntered,
  onExited,
}: ListItemProps) => {
  const itemRef = useRef<HTMLLIElement>(null);
  const latestCallbacks = useRef({ onEntered, onExited });

  useLayoutEffect(() => {
    latestCallbacks.current = { onEntered, onExited };
  });

  useLayoutEffect(() => {
    const item = itemRef.current;
    if (isExiting && item !== null) {
      moveFocusPastItem(item);
    }
  }, [isExiting]);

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
  }, [isEntering]);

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
  }, [isExiting]);

  return (
    <li
      ref={itemRef}
      className="og-list-item"
      style={style}
      data-testid={testId}
      data-state={listItemStateOf(isEntering, isExiting)}
      inert={isExiting || undefined}
      aria-hidden={isExiting || undefined}
    >
      <div className="og-list-item-inner">{children}</div>
    </li>
  );
};
