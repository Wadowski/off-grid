// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { PROGRESS_BAR_HEIGHT } from "../constants.js";
import { cssVar } from "../css-var.js";
import type { ProgressBarTone } from "./types.js";

const PROGRESS_FILL_COLOUR: Record<ProgressBarTone, string> = {
  accent: cssVar("color-accent"),
  good: cssVar("color-good"),
};

export const progressTrackStyle: CSSProperties = {
  width: "100%",
  height: PROGRESS_BAR_HEIGHT,
  overflow: "hidden",
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-surface-2"),
};

export const progressFillStyle = (percent: number, tone: ProgressBarTone): CSSProperties => ({
  width: `${percent}%`,
  height: "100%",
  borderRadius: cssVar("radius-full"),
  background: PROGRESS_FILL_COLOUR[tone],
});
