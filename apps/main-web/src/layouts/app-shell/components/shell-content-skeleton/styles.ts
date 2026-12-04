// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const SKELETON_HEADING_WIDTH = "40%";
export const SKELETON_SUBTITLE_WIDTH = "60%";
export const SKELETON_CARD_HEIGHT = "7rem";

export const shellContentSkeletonStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
};

export const shellContentSkeletonTitleStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};

export const shellContentSkeletonGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))",
  gap: tokens.space[4],
};
