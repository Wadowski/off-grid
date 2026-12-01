// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it, vi } from "vitest";
import { createUploadId } from "./create-upload-id.js";

describe("createUploadId", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("makes a 32 character hex id without crypto.randomUUID, which browsers expose only on HTTPS and localhost", () => {
    vi.stubGlobal("crypto", {
      getRandomValues: <T extends ArrayBufferView>(array: T): T => {
        new Uint8Array(array.buffer, array.byteOffset, array.byteLength).fill(0xab);
        return array;
      },
    });

    expect(createUploadId()).toBe("ab".repeat(16));
  });

  it("makes a different id each time", () => {
    const ids = new Set(Array.from({ length: 50 }, () => createUploadId()));

    expect(ids.size).toBe(50);
    expect(ids.values().next().value).toMatch(/^[0-9a-f]{32}$/);
  });
});
