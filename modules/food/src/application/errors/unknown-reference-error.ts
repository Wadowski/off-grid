// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class UnknownReferenceError extends Error {
  constructor() {
    super("A category, nutrient, allergen or diet type code is not in the lists.");
    this.name = "UnknownReferenceError";
  }
}
