// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { flushSync } from "react-dom";
import { setRouteMotion } from "./set-route-motion.js";
import type { RouteMotionKind } from "./types.js";

export const runViewTransition = (kind: RouteMotionKind, update: () => void): void => {
  setRouteMotion(kind);
  if (typeof document.startViewTransition !== "function") {
    update();
    return;
  }
  document.startViewTransition(() => {
    flushSync(update);
  });
};
