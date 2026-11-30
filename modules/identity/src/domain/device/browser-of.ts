// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { BROWSER_PATTERNS } from "./device-patterns.js";
import { firstMatchingName } from "./first-matching-name.js";

export const browserOf = (userAgent: string): string | null =>
  firstMatchingName(userAgent, BROWSER_PATTERNS);
