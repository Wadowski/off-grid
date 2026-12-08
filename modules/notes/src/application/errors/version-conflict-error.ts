// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { VERSION_CONFLICT_MESSAGE } from "../../constants.js";

export class VersionConflictError extends Error {
  readonly currentVersion: number;

  constructor(currentVersion: number) {
    super(VERSION_CONFLICT_MESSAGE);
    this.name = "VersionConflictError";
    this.currentVersion = currentVersion;
  }
}
