// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SourceLinkFilter } from "./source-link-types.js";

export const lockSourceLinks = async (
  tx: ModuleTransaction,
  filter: SourceLinkFilter,
): Promise<void> => {
  await tx.calendarSourceLink.updateMany({ where: filter, data: { updatedAt: new Date() } });
};
