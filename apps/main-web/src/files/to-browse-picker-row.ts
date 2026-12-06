// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileKindFromMimeType } from "@offgrid/ui";
import type { FileListItem, LinkFilePickerRow } from "./types.js";

export const toBrowsePickerRow = (item: FileListItem): LinkFilePickerRow =>
  item.isFolder
    ? { kind: "folder", id: item.id, name: item.name, itemCount: item.itemCount }
    : {
        kind: "file",
        id: item.id,
        driveId: item.driveId,
        name: item.name,
        fileKind: fileKindFromMimeType(item.mimeType, false),
        sizeBytes: item.size,
        modifiedAt: new Date(item.updatedAt),
        caption: null,
      };
