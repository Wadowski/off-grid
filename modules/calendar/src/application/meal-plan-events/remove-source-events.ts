// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { deleteEvents } from "../../infrastructure/calendar-events/delete-events.js";
import {
  deleteSourceLinks,
  findSourceLinksOfSource,
  lockSourceLinks,
  type SourceLinkRecord,
} from "../../infrastructure/source-links/index.js";
import type { SourceKey } from "../../types.js";

export const removeSourceEvents = async (
  tx: ModuleTransaction,
  source: SourceKey & { readonly userId: string },
  isRemovable: (link: SourceLinkRecord) => boolean,
): Promise<void> => {
  await withUserContext(tx, source.userId);
  await lockSourceLinks(tx, source);
  const links = (await findSourceLinksOfSource(tx, source)).filter(isRemovable);
  await deleteEvents(
    tx,
    links.map((link) => link.eventId),
  );
  await deleteSourceLinks(tx, links);
};
