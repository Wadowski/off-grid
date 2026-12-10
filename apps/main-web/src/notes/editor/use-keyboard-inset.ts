// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import { toKeyboardInset } from "./to-keyboard-inset.js";

export const useKeyboardInset = (enabled: boolean): number => {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport ?? undefined;
    if (!enabled || viewport === undefined) {
      setInset(0);
      return undefined;
    }
    const update = () =>
      setInset(
        toKeyboardInset(window.innerHeight, {
          height: viewport.height,
          offsetTop: viewport.offsetTop,
        }),
      );
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [enabled]);

  return inset;
};
