// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteOwner, OwnerCollections } from "./types.js";

export const toTodoCount = (owners: Readonly<Record<NoteOwner, OwnerCollections>>): number =>
  Object.values(owners).reduce((total, owner) => total + owner.counts.todo, 0);
