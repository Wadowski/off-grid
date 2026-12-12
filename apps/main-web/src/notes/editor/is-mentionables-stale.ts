// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MENTIONABLES_STALE_MS } from "../constants.js";

export const isMentionablesStale = (loadedAt: number | null, now: number): boolean =>
  loadedAt === null || now - loadedAt >= MENTIONABLES_STALE_MS;
