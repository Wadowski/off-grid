// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileSearchResultSchema } from "@offgrid/contracts";
import { encodeFileSearchCursor } from "../../domain/files/encode-file-search-cursor.js";
import type { FileSearchPage } from "../../types.js";
import { toFile } from "./to-file.js";

export const toFileSearchResult = (page: FileSearchPage) =>
  fileSearchResultSchema.parse({
    items: page.records.map(toFile),
    nextCursor: page.nextCursor === null ? null : encodeFileSearchCursor(page.nextCursor),
  });
