// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { noteEndIdsOf } from "../../domain/note-end-ids-of.js";
import { deleteCrossEntityLink } from "../../infrastructure/cross-entity-links/delete-cross-entity-link.js";
import { findCrossEntityLinkById } from "../../infrastructure/cross-entity-links/find-cross-entity-link-by-id.js";
import { setLinkContext } from "../../infrastructure/cross-entity-links/set-link-context.js";
import { findNoteAccesses } from "../../infrastructure/linkable-entities/find-note-accesses.js";
import type { ActingContext, RemoveCrossEntityLinkOutcome } from "../../types.js";

export const removeCrossEntityLink = (
  db: ModuleDatabase,
  acting: ActingContext,
  linkId: string,
): Promise<RemoveCrossEntityLinkOutcome> =>
  db.$transaction(async (tx) => {
    await setLinkContext(tx, acting);
    const link = await findCrossEntityLinkById(tx, linkId);
    if (link === null) {
      return { outcome: "not-found" };
    }
    const noteIds = noteEndIdsOf(link);
    const noteAccesses = await findNoteAccesses(tx, noteIds, acting);
    if (noteAccesses.length !== new Set(noteIds).size) {
      return { outcome: "not-found" };
    }
    if (noteAccesses.some((note) => note.access === "view")) {
      return { outcome: "forbidden" };
    }
    const deleted = await deleteCrossEntityLink(tx, linkId);
    return deleted ? { outcome: "found", value: null } : { outcome: "not-found" };
  });
