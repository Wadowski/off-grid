// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessType } from "./types.js";
import { GRANTABLE_ACCESS } from "./constants.js";

export const isGrantable = (access: AccessType): boolean => {
  return GRANTABLE_ACCESS.some((grantable) => grantable === access);
};
