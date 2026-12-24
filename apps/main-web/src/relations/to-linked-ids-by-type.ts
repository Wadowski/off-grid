// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedIdsByType } from "../link-picker/types.js";
import { toLinkedIds } from "./to-linked-ids.js";
import type { EntityLinkRecord } from "./types.js";

export const toLinkedIdsByType = (links: readonly EntityLinkRecord[]): LinkedIdsByType => ({
  "calendar-event": toLinkedIds(links, "calendar-event"),
  file: toLinkedIds(links, "file"),
  note: toLinkedIds(links, "note"),
});
