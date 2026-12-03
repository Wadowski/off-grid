// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FocusEvent } from "react";
import { useEffect, useRef } from "react";
import type { ToastTimerHandlers, ToastTimerHold } from "./types.js";

export const useToastTimer = (
  durationMs: number,
  onExpire: () => void,
  active: boolean,
): ToastTimerHandlers => {
  const expireRef = useRef(onExpire);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingMsRef = useRef(durationMs);
  const startedAtRef = useRef(0);
  const holdsRef = useRef(new Set<ToastTimerHold>());
  const expiredRef = useRef(false);

  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  const expire = (): void => {
    timerRef.current = null;
    remainingMsRef.current = 0;
    expiredRef.current = true;
    expireRef.current();
  };

  const startTimer = (): void => {
    if (expiredRef.current || timerRef.current !== null || holdsRef.current.size > 0) {
      return;
    }
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(expire, Math.max(0, remainingMsRef.current));
  };

  const pauseTimer = (): void => {
    if (timerRef.current === null) {
      return;
    }
    clearTimeout(timerRef.current);
    timerRef.current = null;
    remainingMsRef.current -= Date.now() - startedAtRef.current;
  };

  useEffect(() => {
    if (!active) {
      return undefined;
    }
    remainingMsRef.current = durationMs;
    expiredRef.current = false;
    holdsRef.current.clear();
    startTimer();
    return pauseTimer;
  }, [active, durationMs]);

  const hold = (reason: ToastTimerHold): void => {
    holdsRef.current.add(reason);
    pauseTimer();
  };

  const release = (reason: ToastTimerHold): void => {
    holdsRef.current.delete(reason);
    startTimer();
  };

  return {
    onPointerEnter: () => hold("pointer"),
    onPointerLeave: () => release("pointer"),
    onFocus: () => hold("focus"),
    onBlur: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        release("focus");
      }
    },
  };
};
