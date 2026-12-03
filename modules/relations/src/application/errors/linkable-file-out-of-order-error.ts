// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class LinkableFileOutOfOrderError extends Error {
  constructor() {
    super("A file change arrived before an earlier change it depends on.");
    this.name = "LinkableFileOutOfOrderError";
  }
}
