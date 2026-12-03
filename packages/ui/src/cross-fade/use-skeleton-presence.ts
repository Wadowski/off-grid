// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useLayoutEffect, useRef, useState } from "react";
import { readExitDurationMs } from "../exit-motion/read-exit-duration-ms.js";
import { scheduleDeferredClose } from "../exit-motion/schedule-deferred-close.js";

export const useSkeletonPresence = (isLoading: boolean) => {
  const skeletonRef = useRef<HTMLDivElement>(null);
  const [isSkeletonMounted, setIsSkeletonMounted] = useState(isLoading);

  useLayoutEffect(() => {
    if (isLoading) {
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
  }, [isLoading]);

  return { skeletonRef, isSkeletonMounted };
};
