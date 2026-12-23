// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";

export const useIsVisible = (): readonly [(node: Element | null) => void, boolean] => {
  const [node, setNode] = useState<Element | null>(null);
  const [visible, setVisible] = useState(typeof IntersectionObserver === "undefined");
  const ref = useCallback((next: Element | null) => setNode(next), []);

  useEffect(() => {
    if (node === null || visible) {
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, visible]);

  return [ref, visible];
};
