// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ActingContext, LinkEndpoint } from "../../types.js";
import { findVisibleLinkableFiles } from "../linkable-files/find-visible-linkable-files.js";
import { findVisibleNoteTitles } from "./find-visible-note-titles.js";

export const findVisibleLinkableTitle = async (
  tx: ModuleTransaction,
  acting: ActingContext,
  endpoint: LinkEndpoint,
): Promise<string | null> => {
  if (endpoint.entityType === "file") {
    const [file] = await findVisibleLinkableFiles(tx, [endpoint.entityId]);
    return file?.name ?? null;
  }
  if (endpoint.entityType === "note") {
    const [note] = await findVisibleNoteTitles(tx, acting, [endpoint]);
    return note?.title ?? null;
  }
  const row = await tx.relationsLinkableEntity.findFirst({
    where: { entityType: endpoint.entityType, entityId: endpoint.entityId, isRemoved: false },
    select: { title: true },
  });
  return row?.title ?? null;
};
