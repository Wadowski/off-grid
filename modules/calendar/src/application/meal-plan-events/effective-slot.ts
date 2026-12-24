// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SourceLinkRecord } from "../../infrastructure/source-links/index.js";
import type { EventSlot } from "../../types.js";

export const effectiveSlot = (
  link: SourceLinkRecord | null | undefined,
  planned: EventSlot,
): EventSlot =>
  link?.timeOverridden === true ? { startsAt: link.startsAt, endsAt: link.endsAt } : planned;
