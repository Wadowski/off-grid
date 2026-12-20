// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type UnitKind = "mass" | "volume" | "count";

export type StoredUnitCode = "g" | "ml" | "piece";

export type DisplayUnitCode =
  "ug" | "mg" | "g" | "kg" | "oz" | "lb" | "ml" | "l" | "tsp" | "tbsp" | "cup" | "fl_oz" | "piece";

export interface DisplayUnit {
  readonly code: DisplayUnitCode;
  readonly kind: UnitKind;
  readonly stored: StoredUnitCode;
  readonly factor: number;
}

export type ConversionResult =
  | { readonly ok: true; readonly value: number }
  | { readonly ok: false; readonly reason: "different-kind" };
