// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileSearchHit } from "../../types.js";
import { toFile } from "./to-file.js";

export const toFileSearchHit = (hit: FileSearchHit) =>
  hit.record.isFolder
    ? { ...toFile(hit.record), parentPath: [...hit.parentPath] }
    : toFile(hit.record);
