// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it, vi } from "vitest";
import { createRandomHexId } from "./create-random-hex-id.js";

describe("createRandomHexId", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("makes two hex characters per byte without crypto.randomUUID, which browsers expose only on HTTPS and localhost", () => {
    vi.stubGlobal("crypto", {
      getRandomValues: <T extends ArrayBufferView>(array: T): T => {
        new Uint8Array(array.buffer, array.byteOffset, array.byteLength).fill(0xab);
        return array;
      },
    });

    expect(createRandomHexId(16)).toBe("ab".repeat(16));
    expect(createRandomHexId(8)).toBe("ab".repeat(8));
  });

  it("makes a different id each time", () => {
    const ids = new Set(Array.from({ length: 50 }, () => createRandomHexId(16)));

    expect(ids.size).toBe(50);
    expect(ids.values().next().value).toMatch(/^[0-9a-f]{32}$/);
  });
});
