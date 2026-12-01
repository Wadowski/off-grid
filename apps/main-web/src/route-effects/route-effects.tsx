// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Outlet } from "react-router-dom";
import { useFocusOnRouteChange } from "./use-focus-on-route-change.js";
import { useScrollRestoration } from "./use-scroll-restoration.js";

export const RouteEffects = () => {
  useScrollRestoration();
  useFocusOnRouteChange();
  return <Outlet />;
};
