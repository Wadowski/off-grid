// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readScrollPositions } from "./read-scroll-positions.js";

export const savedScrollOf = (locationKey: string): number | undefined =>
  readScrollPositions()[locationKey];
