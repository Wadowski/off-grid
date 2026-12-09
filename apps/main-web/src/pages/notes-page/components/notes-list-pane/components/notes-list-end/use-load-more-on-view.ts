// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef, type RefObject } from "react";

export const useLoadMoreOnView = (
  target: RefObject<HTMLElement | null>,
  enabled: boolean,
  onLoadMore: () => void,
): void => {
  const latestOnLoadMore = useRef(onLoadMore);
  latestOnLoadMore.current = onLoadMore;

  useEffect(() => {
    const element = target.current;
    if (!enabled || element === null) {
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        latestOnLoadMore.current();
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled, target]);
};
