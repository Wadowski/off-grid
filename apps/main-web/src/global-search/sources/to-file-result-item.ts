// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileKindFromMimeType } from "@offgrid/ui";
import type { FileSearchFileHit, SearchResultItem } from "../types.js";

export const toFileResultItem = (hit: FileSearchFileHit, driveName: string): SearchResultItem => ({
  sourceId: "files",
  key: `files:${hit.id}`,
  title: hit.name,
  subtitle: driveName === "" ? null : { kind: "text", value: driveName },
  iconKind: fileKindFromMimeType(hit.mimeType, false),
  target: { kind: "file", driveId: hit.driveId, fileId: hit.id },
});
