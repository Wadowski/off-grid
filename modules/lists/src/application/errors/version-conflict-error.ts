// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class VersionConflictError extends Error {
  readonly currentVersion: number;

  constructor(currentVersion: number) {
    super("The list version does not match.");
    this.name = "VersionConflictError";
    this.currentVersion = currentVersion;
  }
}
