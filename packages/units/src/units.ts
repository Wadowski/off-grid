// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DISPLAY_UNITS } from "./constants.js";
import type { ConversionResult, DisplayUnit, DisplayUnitCode, UnitKind } from "./types.js";

const cleanFloat = (value: number): number => Number(value.toPrecision(12));

export const displayUnitsOfKind = (kind: UnitKind): readonly DisplayUnit[] =>
  DISPLAY_UNITS.filter((unit) => unit.kind === kind);

export const findDisplayUnit = (code: DisplayUnitCode): DisplayUnit | undefined =>
  DISPLAY_UNITS.find((unit) => unit.code === code);

export const toStoredQuantity = (
  value: number,
  unit: DisplayUnit,
): { readonly value: number; readonly unit: DisplayUnit["stored"] } => ({
  value: cleanFloat(value * unit.factor),
  unit: unit.stored,
});

export const convertQuantity = (
  value: number,
  from: DisplayUnit,
  to: DisplayUnit,
): ConversionResult => {
  if (from.kind !== to.kind) {
    return { ok: false, reason: "different-kind" };
  }
  return { ok: true, value: cleanFloat((value * from.factor) / to.factor) };
};

export const roundForDisplay = (value: number, decimals = 2): number => {
  const scale = 10 ** decimals;
  return (Math.sign(value) * Math.round(Math.abs(value) * scale)) / scale;
};
