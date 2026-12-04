// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { SKELETON_VARIANT_DEFAULTS } from "../constants.js";
import { cssVar } from "../css-var.js";
import type { SkeletonVariant } from "./types.js";

export const skeletonStyle = (
  variant: SkeletonVariant,
  width: string | undefined,
  height: string | undefined,
): CSSProperties => {
  const defaults = SKELETON_VARIANT_DEFAULTS[variant];
  return {
    display: "block",
    width: width ?? defaults.width,
    height: height ?? defaults.height,
    flexShrink: 0,
    borderRadius: defaults.radius,
    background: cssVar("color-surface-high"),
  };
};
