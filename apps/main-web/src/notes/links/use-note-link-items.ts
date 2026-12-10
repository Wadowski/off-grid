// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEntityLinkItems } from "../../relations/use-entity-link-items.js";
import type { EntityLinkItemsState } from "../../relations/types.js";
import type { Drive } from "../../files/types.js";
import { subscribeNotesChanged } from "../subscribe-notes-changed.js";

export const useNoteLinkItems = (
  noteId: string,
  familyId: Drive["familyId"],
  removable: boolean,
): EntityLinkItemsState =>
  useEntityLinkItems("note", noteId, familyId ?? undefined, removable, subscribeNotesChanged);
