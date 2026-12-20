// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class UnknownMealTypeError extends Error {
  constructor() {
    super("A meal type code is not in the list.");
    this.name = "UnknownMealTypeError";
  }
}
