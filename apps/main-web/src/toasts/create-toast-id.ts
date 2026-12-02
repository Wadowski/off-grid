// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const TOAST_ID_BYTES = 8;

export const createToastId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(TOAST_ID_BYTES)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
