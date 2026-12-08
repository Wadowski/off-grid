// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { OwnerCollections } from "./types.js";

export const EMPTY_OWNER_COLLECTIONS: OwnerCollections = {
  status: "loading",
  folders: [],
  counts: { all: 0, pinned: 0, archived: 0 },
  trashCount: 0,
};
