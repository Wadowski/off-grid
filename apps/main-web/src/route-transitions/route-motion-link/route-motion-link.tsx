// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Link } from "react-router-dom";
import { setRouteMotion } from "../set-route-motion.js";
import type { RouteMotionLinkProps } from "./types.js";

export const RouteMotionLink = ({ motion, onClick, ...linkProps }: RouteMotionLinkProps) => (
  <Link
    {...linkProps}
    viewTransition
    onClick={(event) => {
      setRouteMotion(motion);
      onClick?.(event);
    }}
  />
);
