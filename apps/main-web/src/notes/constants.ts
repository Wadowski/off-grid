// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { OwnerCollections, OwnerTags } from "./types.js";

export const PERSONAL_OWNER = "personal";

export const SMART_VIEW_ALL = "all";
export const SMART_VIEW_PINNED = "pinned";
export const SMART_VIEW_ARCHIVED = "archived";
export const SMART_VIEW_TRASH = "trash";

export const TAG_CLOUD_LIMIT = 5;

export const NOTES_ROUTE_ROOT = "/notes";
export const NOTES_DEFAULT_PATH = "/notes/personal/all";

export const EMPTY_OWNER_COLLECTIONS: OwnerCollections = {
  status: "loading",
  folders: [],
  counts: { all: 0, pinned: 0, archived: 0 },
  trashCount: 0,
};

export const EMPTY_OWNER_TAGS: OwnerTags = { status: "loading", tags: [] };
