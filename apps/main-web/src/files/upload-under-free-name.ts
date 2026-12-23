// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listDrives, uploadFile } from "./files-api.js";
import { toFilesErrorTextId } from "./to-files-error-text-id.js";
import { toFreeFileName } from "./to-free-file-name.js";
import { toPersonalDriveId } from "./to-personal-drive-id.js";
import type { FileEntry } from "./types.js";

export const uploadUnderFreeName = async (file: File, attempts: number): Promise<FileEntry> => {
  const driveId = toPersonalDriveId(await listDrives());
  if (driveId === null) {
    throw new Error("No personal drive");
  }
  for (let attempt = 1; ; attempt += 1) {
    const named = new File([file], toFreeFileName(file.name, attempt), { type: file.type });
    try {
      return await uploadFile(driveId, { file: named });
    } catch (error) {
      if (attempt >= attempts || toFilesErrorTextId(error) !== "files.errors.nameTaken") {
        throw error;
      }
    }
  }
};
