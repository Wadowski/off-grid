// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { readExitDurationMs } from "../exit-motion/read-exit-duration-ms.js";
import { scheduleDeferredClose } from "../exit-motion/schedule-deferred-close.js";
import { SKELETON_DELAY_MS } from "./constants.js";

export const useSkeletonPresence = (isLoading: boolean) => {
  const skeletonRef = useRef<HTMLDivElement>(null);
  const [isDelayOver, setIsDelayOver] = useState(false);
  const showSkeleton = isLoading && isDelayOver;
  const [isSkeletonMounted, setIsSkeletonMounted] = useState(showSkeleton);

  useEffect(() => {
    if (!isLoading) {
      setIsDelayOver(false);
      return undefined;
    }
    const timer = setTimeout(() => setIsDelayOver(true), SKELETON_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isLoading]);

  useLayoutEffect(() => {
    if (showSkeleton) {
      setIsSkeletonMounted(true);
      return undefined;
    }
    const skeleton = skeletonRef.current;
    if (skeleton === null) {
      setIsSkeletonMounted(false);
      return undefined;
    }
    return scheduleDeferredClose(
      skeleton,
      () => setIsSkeletonMounted(false),
      readExitDurationMs(skeleton),
    );
  }, [showSkeleton]);

  return { skeletonRef, isSkeletonMounted, showSkeleton };
};
