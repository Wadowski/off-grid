// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { unambiguousMentionNames } from "./unambiguous-mention-names.js";

describe("unambiguousMentionNames", () => {
  it("drops every name that appears more than once, ignoring case", () => {
    expect(unambiguousMentionNames(["Ben", "ben", "Dora"])).toEqual(["Dora"]);
  });

  it("sorts the remaining names longest first", () => {
    expect(unambiguousMentionNames(["Ben", "Ben Nowak", "Dora"])).toEqual([
      "Ben Nowak",
      "Dora",
      "Ben",
    ]);
  });
});
