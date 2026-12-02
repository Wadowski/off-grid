// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Outlet, ScrollRestoration } from "react-router-dom";
import { useFocusOnRouteChange } from "./use-focus-on-route-change.js";
import { usePrefetchOnIntent } from "../route-loading/use-prefetch-on-intent/use-prefetch-on-intent.js";

export const RouteEffects = () => {
  useFocusOnRouteChange();
  usePrefetchOnIntent();
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  );
};
