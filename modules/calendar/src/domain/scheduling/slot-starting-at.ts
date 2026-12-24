// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MINUTE_MS } from "../../constants.js";
import type { EventSlot } from "../../types.js";

export const slotStartingAt = (startsAt: Date, durationMinutes: number): EventSlot => ({
  startsAt,
  endsAt: new Date(startsAt.getTime() + durationMinutes * MINUTE_MS),
});
