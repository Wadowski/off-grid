// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "../tokens.js";
import type { ToastRegionPlacement } from "./types.js";

export const TOAST_REGION_SLIDE: Readonly<Record<ToastRegionPlacement, string>> = {
  "bottom-start": tokens.space[2],
  top: `calc(-1 * ${tokens.space[2]})`,
};
