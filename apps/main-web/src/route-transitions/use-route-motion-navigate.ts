// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useNavigate, type To } from "react-router-dom";
import { setRouteMotion } from "./set-route-motion.js";
import type { RouteMotionKind } from "./types.js";

export const useRouteMotionNavigate = () => {
  const navigate = useNavigate();
  return (to: To, motion: RouteMotionKind): void => {
    setRouteMotion(motion);
    navigate(to, { viewTransition: true });
  };
};
