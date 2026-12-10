// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER, SHARED_OWNER, TODO_OWNER } from "./constants.js";
import type { NoteOwner } from "./types.js";

export const toRailOwner = (owner: NoteOwner): NoteOwner =>
  owner === SHARED_OWNER || owner === TODO_OWNER ? PERSONAL_OWNER : owner;
