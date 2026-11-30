// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SYSTEM_PATTERNS } from "./device-patterns.js";
import { firstMatchingName } from "./first-matching-name.js";

export const systemOf = (userAgent: string): string | null =>
  firstMatchingName(userAgent, SYSTEM_PATTERNS);
