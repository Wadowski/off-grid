// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileSearchOptions } from "./types.js";

export const withFileSearchQuery = (path: string, options: FileSearchOptions): string => {
  const params = new URLSearchParams();
  params.set("q", options.q);
  for (const driveId of options.driveId ?? []) {
    params.append("driveId", driveId);
  }
  if (options.limit !== undefined) {
    params.set("limit", String(options.limit));
  }
  if (options.cursor !== undefined) {
    params.set("cursor", options.cursor);
  }
  if (options.includeFolders === true) {
    params.set("includeFolders", "true");
  }
  return `${path}?${params.toString()}`;
};
