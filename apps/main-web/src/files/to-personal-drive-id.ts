// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive } from "./types.js";

export const toPersonalDriveId = (drives: readonly Drive[]): Drive["id"] | null =>
  drives.find((drive) => drive.familyId === null)?.id ?? null;
