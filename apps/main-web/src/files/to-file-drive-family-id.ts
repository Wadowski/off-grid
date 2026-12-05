// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive } from "./types.js";

export const toFileDriveFamilyId = (
  drives: readonly Drive[],
  driveId: Drive["id"],
): Drive["familyId"] | undefined => drives.find((drive) => drive.id === driveId)?.familyId;
