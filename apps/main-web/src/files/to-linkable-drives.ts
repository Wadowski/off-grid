// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive } from "./types.js";

export const toLinkableDrives = (
  drives: readonly Drive[],
  eventFamilyId: Drive["familyId"],
): Drive[] =>
  eventFamilyId === null
    ? [...drives]
    : drives.filter((drive) => drive.familyId === null || drive.familyId === eventFamilyId);
