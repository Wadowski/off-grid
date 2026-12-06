// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef, type SyntheticEvent } from "react";
import { readExitDurationMs } from "../exit-motion/read-exit-duration-ms.js";
import { scheduleDeferredClose } from "../exit-motion/schedule-deferred-close.js";

export const useDeferredClose = (onClose: () => void) => {
  const cancelPendingRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const cancelOnUnmount = () => cancelPendingRef.current();
    return cancelOnUnmount;
  }, []);

  return (event: SyntheticEvent<HTMLDialogElement>): void => {
    event.stopPropagation();
    cancelPendingRef.current();
    const element = event.currentTarget;
    cancelPendingRef.current = scheduleDeferredClose(element, onClose, readExitDurationMs(element));
  };
};
