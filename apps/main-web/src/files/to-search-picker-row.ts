// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileKindFromMimeType } from "@offgrid/ui";
import type { FileSearchHit, LinkFilePickerRow } from "./types.js";

export const toSearchPickerRow = (
  hit: FileSearchHit,
  caption: string | null,
): LinkFilePickerRow => ({
  kind: "file",
  id: hit.id,
  driveId: hit.driveId,
  name: hit.name,
  fileKind: fileKindFromMimeType(hit.mimeType, false),
  sizeBytes: hit.size,
  modifiedAt: new Date(hit.updatedAt),
  caption,
});
