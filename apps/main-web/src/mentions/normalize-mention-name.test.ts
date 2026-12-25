// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { normalizeMentionName } from "./normalize-mention-name.js";

describe("normalizeMentionName", () => {
  it("lowercases a name so that names differing only in case compare equal", () => {
    expect(normalizeMentionName("BEN Nowak")).toBe(normalizeMentionName("ben nowak"));
  });

  it("keeps the characters that are not letters", () => {
    expect(normalizeMentionName("Ben_2")).toBe("ben_2");
  });
});
