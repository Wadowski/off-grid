// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DevicePattern } from "../../types.js";

export const firstMatchingName = (
  userAgent: string,
  patterns: readonly DevicePattern[],
): string | null => patterns.find((pattern) => pattern.token.test(userAgent))?.name ?? null;
