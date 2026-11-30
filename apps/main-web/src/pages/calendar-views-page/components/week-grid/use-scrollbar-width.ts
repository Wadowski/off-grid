// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useLayoutEffect, useState, type RefObject } from "react";

export const useScrollbarWidth = (ref: RefObject<HTMLElement | null>): number => {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      const element = ref.current;
      setWidth(element === null ? 0 : element.offsetWidth - element.clientWidth);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  });

  return width;
};
