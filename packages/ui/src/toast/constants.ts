// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../css-var.js";
import type { ToastTone } from "./types.js";

export const TOAST_TONE_ICONS: Readonly<Record<ToastTone, string>> = {
  success: "check_circle",
  info: "info",
  error: "error",
};

export const TOAST_TONE_COLORS: Readonly<Record<ToastTone, string>> = {
  success: cssVar("color-good"),
  info: cssVar("color-accent"),
  error: cssVar("color-danger"),
};
