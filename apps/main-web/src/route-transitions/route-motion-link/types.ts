// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkProps } from "react-router-dom";
import type { RouteMotionKind } from "../types.js";

export type RouteMotionLinkProps = Omit<LinkProps, "viewTransition"> & {
  readonly motion: RouteMotionKind;
};
