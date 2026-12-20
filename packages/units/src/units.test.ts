// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  DISPLAY_UNITS,
  convertQuantity,
  displayUnitsOfKind,
  findDisplayUnit,
  roundForDisplay,
  toStoredQuantity,
} from "./index.js";
import type { DisplayUnitCode } from "./index.js";

const unit = (code: DisplayUnitCode) => {
  const found = findDisplayUnit(code);
  if (!found) throw new Error(`missing display unit ${code}`);
  return found;
};
const oneInStored: Record<DisplayUnitCode, number> = {
  ug: 0.000001,
  mg: 0.001,
  g: 1,
  kg: 1000,
  oz: 28.35,
  lb: 453.59,
  ml: 1,
  l: 1000,
  tsp: 4.93,
  tbsp: 14.79,
  cup: 236.59,
  fl_oz: 29.57,
  piece: 1,
};

describe("toStoredQuantity", () => {
  it.each(DISPLAY_UNITS.map((u) => [u.code, u.stored] as const))(
    "stores %s in %s",
    (code, stored) => {
      expect(toStoredQuantity(1, unit(code)).unit).toBe(stored);
    },
  );

  it.each(DISPLAY_UNITS.map((u) => u.code))("1 %s is about the expected amount", (code) => {
    expect(toStoredQuantity(1, unit(code)).value).toBeCloseTo(oneInStored[code], 1);
  });

  it("converts 2 tablespoons to millilitres (US tablespoon)", () => {
    expect(toStoredQuantity(2, unit("tbsp"))).toEqual({ value: 29.5735295625, unit: "ml" });
  });
});

describe("convertQuantity", () => {
  const pairs = DISPLAY_UNITS.flatMap((from) =>
    displayUnitsOfKind(from.kind).map((to) => [from.code, to.code] as const),
  );

  it.each(pairs)("%s to %s and back returns the original value", (from, to) => {
    const there = convertQuantity(7, unit(from), unit(to));
    expect(there.ok).toBe(true);
    if (!there.ok) return;
    const back = convertQuantity(there.value, unit(to), unit(from));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.value).toBeCloseTo(7, 9);
  });

  it("converts 1 kg to 1000 g", () => {
    expect(convertQuantity(1, unit("kg"), unit("g"))).toEqual({ ok: true, value: 1000 });
  });

  it("converts 1 cup to 16 tablespoons within US customary sizes", () => {
    const result = convertQuantity(1, unit("cup"), unit("tbsp"));
    expect(result.ok && roundForDisplay(result.value, 6)).toBe(16);
  });

  it("converts 1 lb to 16 oz", () => {
    const result = convertQuantity(1, unit("lb"), unit("oz"));
    expect(result.ok && roundForDisplay(result.value, 6)).toBe(16);
  });

  it("refuses to convert mass into volume", () => {
    expect(convertQuantity(1, unit("g"), unit("ml"))).toEqual({
      ok: false,
      reason: "different-kind",
    });
  });

  it("refuses to convert pieces into grams", () => {
    expect(convertQuantity(2, unit("piece"), unit("g"))).toEqual({
      ok: false,
      reason: "different-kind",
    });
  });
});

describe("roundForDisplay", () => {
  it.each([
    [1.234, 2, 1.23],
    [1.235, 2, 1.24],
    [-1.235, 2, -1.24],
    [0.004, 2, 0],
    [2.5, 0, 3],
    [-2.5, 0, -3],
  ])("rounds %s to %s decimals as %s", (value, decimals, expected) => {
    expect(roundForDisplay(value, decimals)).toBe(expected);
  });

  it("defaults to two decimals", () => {
    expect(roundForDisplay(4.9289)).toBe(4.93);
  });
});
