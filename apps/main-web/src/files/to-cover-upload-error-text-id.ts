// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toFilesErrorTextId } from "./to-files-error-text-id.js";
import type { CoverUploadErrorTextId } from "./types.js";

export const toCoverUploadErrorTextId = (error: unknown): CoverUploadErrorTextId =>
  toFilesErrorTextId(error) === "files.errors.payloadTooLarge"
    ? "food.coverPhoto.tooLarge"
    : "food.coverPhoto.uploadFailed";
