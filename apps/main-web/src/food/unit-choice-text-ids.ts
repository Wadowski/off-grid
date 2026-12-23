// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { UnitChoice, UnitChoiceTextIds } from "./types.js";

export const UNIT_CHOICE_TEXT_IDS: Record<UnitChoice, UnitChoiceTextIds> = {
  weight: {
    label: "food.ingredients.units.weight",
    basis: "food.ingredients.units.basisWeight",
    per: "food.ingredients.units.perWeight",
    energyPer: "food.ingredients.units.energyPerWeight",
  },
  volume: {
    label: "food.ingredients.units.volume",
    basis: "food.ingredients.units.basisVolume",
    per: "food.ingredients.units.perVolume",
    energyPer: "food.ingredients.units.energyPerVolume",
  },
  piece: {
    label: "food.ingredients.units.piece",
    basis: "food.ingredients.units.basisPiece",
    per: "food.ingredients.units.perPiece",
    energyPer: "food.ingredients.units.energyPerPiece",
  },
};
