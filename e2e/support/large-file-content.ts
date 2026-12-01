// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createHash } from "node:crypto";

export const LARGE_FILE_BYTES = 64 * 1024 * 1024;

export const largeFileBytes = (sizeBytes: number = LARGE_FILE_BYTES): Buffer => {
  const bytes = Buffer.alloc(sizeBytes);
  for (let index = 0; index < sizeBytes; index += 1) {
    bytes[index] = index % 251;
  }
  return bytes;
};

export const sha256Of = (bytes: Buffer): string => createHash("sha256").update(bytes).digest("hex");
