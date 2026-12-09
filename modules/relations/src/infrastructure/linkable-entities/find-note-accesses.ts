// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { FOLDER_MAX_DEPTH } from "../../constants.js";
import { isEndLive } from "../../domain/is-end-live.js";
import { isOwnedBy } from "../../domain/is-owned-by.js";
import { resolveEndAccess } from "../../domain/resolve-end-access.js";
import type { ActingContext, NoteAccessRecord } from "../../types.js";
import { loadLinkableContainerChains } from "../linkable-containers/load-linkable-container-chains.js";
import { findActiveLinkableGrants } from "../linkable-grants/find-active-linkable-grants.js";
import { findLinkableEntityRows } from "./find-linkable-entity-rows.js";

export const findNoteAccesses = async (
  tx: ModuleTransaction,
  noteIds: readonly string[],
  acting: ActingContext,
): Promise<NoteAccessRecord[]> => {
  if (noteIds.length === 0) {
    return [];
  }
  const notes = await findLinkableEntityRows(tx, "note", noteIds);
  const grants = await findActiveLinkableGrants(tx, "note", noteIds, acting.userId);
  const containerChains = await loadLinkableContainerChains(
    tx,
    "note",
    notes.flatMap((note) => (note.containerId === null ? [] : [note.containerId])),
    FOLDER_MAX_DEPTH,
  );
  return notes.flatMap((note): NoteAccessRecord[] => {
    const grant = grants.find((row) => row.entityId === note.entityId);
    const access = resolveEndAccess(isOwnedBy(note, acting), grant?.accessType ?? null);
    return access !== null && isEndLive(note, containerChains, FOLDER_MAX_DEPTH)
      ? [{ noteId: note.entityId, title: note.title, access }]
      : [];
  });
};
