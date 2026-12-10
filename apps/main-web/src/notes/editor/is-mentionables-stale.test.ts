// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isMentionablesStale } from "./is-mentionables-stale.js";

describe("isMentionablesStale", () => {
  it("is stale when the people were never loaded", () => {
    expect(isMentionablesStale(null, 1_000)).toBe(true);
  });

  it("is fresh for a minute after loading", () => {
    expect(isMentionablesStale(1_000, 60_999)).toBe(false);
  });

  it("is stale from one minute after loading", () => {
    expect(isMentionablesStale(1_000, 61_000)).toBe(true);
  });
});
