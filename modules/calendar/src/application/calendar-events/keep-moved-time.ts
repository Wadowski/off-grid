// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { overrideSourceLinkTime } from "../../infrastructure/source-links/index.js";
import type { SourceLinkRecord } from "../../infrastructure/source-links/source-link-types.js";
import type { EventSlot } from "../../types.js";

export const keepMovedTime = async (
  tx: ModuleTransaction,
  link: SourceLinkRecord,
  before: EventSlot,
  after: EventSlot,
): Promise<void> => {
  const isMoved =
    before.startsAt.getTime() !== after.startsAt.getTime() ||
    before.endsAt.getTime() !== after.endsAt.getTime();
  if (isMoved) {
    await overrideSourceLinkTime(tx, link, { startsAt: after.startsAt, endsAt: after.endsAt });
  }
};
