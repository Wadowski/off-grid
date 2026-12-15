// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { WeekGridSize } from "./types.js";

export const WEEK_HOUR_PX = 60;
export const MINUTES_PER_HOUR = 60;
export const WEEK_SCROLL_DEFAULT_HOUR = 8;
export const WEEK_SCROLL_MARGIN_MINUTES = 24;
export const WEEK_GUTTER = "2.25rem";
export const WEEK_MIN_BLOCK_PX = 22;
export const WEEK_DETAILED_STACKED_MIN_BLOCK_PX = 56;
export const DESKTOP_WEEK_MIN_BODY_HEIGHT = "12rem";

export const PHONE_WEEK_SIZE: WeekGridSize = {
  hourPx: WEEK_HOUR_PX,
  gutter: WEEK_GUTTER,
  scrollHeight: "32rem",
  scrollFocusable: false,
  card: "compact",
};

export const DESKTOP_WEEK_SIZE: WeekGridSize = {
  hourPx: 68,
  gutter: "3.5rem",
  scrollHeight: "auto",
  scrollFocusable: true,
  card: "detailed",
};
