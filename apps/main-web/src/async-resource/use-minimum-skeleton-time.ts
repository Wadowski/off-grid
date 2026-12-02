// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useLayoutEffect, useRef, useState } from "react";
import { MIN_SKELETON_MS } from "./constants.js";
import type { AsyncStatus } from "./types.js";

export const useMinimumSkeletonTime = (status: AsyncStatus): AsyncStatus => {
  const loadingStartedAt = useRef<number | null>(null);
  const [isHeld, setIsHeld] = useState(false);

  useLayoutEffect(() => {
    if (status === "loading") {
      loadingStartedAt.current = Date.now();
    }
    if (status === "loading" || loadingStartedAt.current === null) {
      setIsHeld(false);
      return undefined;
    }
    const remainingMs = MIN_SKELETON_MS - (Date.now() - loadingStartedAt.current);
    if (remainingMs <= 0) {
      setIsHeld(false);
      return undefined;
    }
    setIsHeld(true);
    const releaseTimer = setTimeout(() => setIsHeld(false), remainingMs);
    return () => clearTimeout(releaseTimer);
  }, [status]);

  if (status === "loading" || isHeld) {
    return "loading";
  }
  return status;
};
