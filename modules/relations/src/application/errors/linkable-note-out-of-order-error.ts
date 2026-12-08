// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class LinkableNoteOutOfOrderError extends Error {
  constructor() {
    super("A note change arrived before an earlier change it depends on.");
    this.name = "LinkableNoteOutOfOrderError";
  }
}
