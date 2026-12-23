// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FileStorage } from "@offgrid/file-storage";
import { uploadFile } from "../src/application/files/upload-file.js";
import { DEFAULT_TEST_MAX_UPLOAD_BYTES } from "./constants.js";
import type { FilesTestDatabase, UploadTestFileInput } from "./types.js";
import { bodyOf } from "./version-fixtures.js";

export const uploadTestFile = async (
  db: FilesTestDatabase,
  storage: FileStorage,
  input: UploadTestFileInput,
): Promise<string> => {
  const outcome = await uploadFile(
    { db: db.db, storage, maxUploadBytes: DEFAULT_TEST_MAX_UPLOAD_BYTES },
    input.userId,
    {
      driveId: input.driveId,
      parentId: input.parentId ?? null,
      name: input.name ?? `${randomUUID()}.jpg`,
      mimeType: input.mimeType ?? "image/jpeg",
      body: bodyOf(input.content ?? "cover bytes"),
      signal: new AbortController().signal,
    },
  );
  if (outcome.outcome !== "found") {
    throw new Error("The test file could not be uploaded");
  }
  return outcome.value.fileId;
};
