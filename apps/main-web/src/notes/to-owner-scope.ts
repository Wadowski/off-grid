// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER } from "./constants.js";
import type { NoteOwner, NoteOwnerScope } from "./types.js";

export const toOwnerScope = (owner: NoteOwner): NoteOwnerScope =>
  owner === PERSONAL_OWNER ? { scope: "personal" } : { scope: "family", familyId: owner };
