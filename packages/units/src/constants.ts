// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DisplayUnit } from "./types.js";

export const DISPLAY_UNITS: readonly DisplayUnit[] = [
  { code: "ug", kind: "mass", stored: "g", factor: 0.000001 },
  { code: "mg", kind: "mass", stored: "g", factor: 0.001 },
  { code: "g", kind: "mass", stored: "g", factor: 1 },
  { code: "kg", kind: "mass", stored: "g", factor: 1000 },
  { code: "oz", kind: "mass", stored: "g", factor: 28.349523125 },
  { code: "lb", kind: "mass", stored: "g", factor: 453.59237 },
  { code: "ml", kind: "volume", stored: "ml", factor: 1 },
  { code: "l", kind: "volume", stored: "ml", factor: 1000 },
  { code: "tsp", kind: "volume", stored: "ml", factor: 4.92892159375 },
  { code: "tbsp", kind: "volume", stored: "ml", factor: 14.78676478125 },
  { code: "cup", kind: "volume", stored: "ml", factor: 236.5882365 },
  { code: "fl_oz", kind: "volume", stored: "ml", factor: 29.5735295625 },
  { code: "piece", kind: "count", stored: "piece", factor: 1 },
];
