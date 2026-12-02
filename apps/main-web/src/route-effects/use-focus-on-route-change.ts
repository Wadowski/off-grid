// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { focusTargetOf } from "./focus-target-of.js";

export const useFocusOnRouteChange = () => {
  const { pathname } = useLocation();
  const previousPathname = useRef<string | null>(null);

  useEffect(() => {
    const isFirstRender = previousPathname.current === null;
    const hasChangedPath = previousPathname.current !== pathname;
    previousPathname.current = pathname;
    if (isFirstRender || !hasChangedPath) {
      return;
    }
    focusTargetOf(document)?.focus({ preventScroll: true });
  }, [pathname]);
};
