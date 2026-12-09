// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER } from "./constants.js";
import type { NoteOwner } from "./types.js";

export const toOwnerLabel = (
  owner: NoteOwner,
  families: readonly { readonly id: string; readonly name: string }[],
): string | null => {
  if (owner === PERSONAL_OWNER) {
    return null;
  }
  return families.find((family) => family.id === owner)?.name ?? null;
};
