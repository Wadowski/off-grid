// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const UPLOAD_ID_BYTES = 16;

export const createUploadId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(UPLOAD_ID_BYTES)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
