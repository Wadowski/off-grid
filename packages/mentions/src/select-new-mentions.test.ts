// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { selectNewMentions } from "./select-new-mentions.js";

describe("selectNewMentions", () => {
  it("returns the parsed ids that are not stored yet", () => {
    expect(selectNewMentions(["a", "b", "c"], ["b"])).toEqual(["a", "c"]);
  });

  it("returns nothing when every parsed id is already stored", () => {
    expect(selectNewMentions(["a"], ["a", "b"])).toEqual([]);
  });

  it("returns every parsed id when nothing is stored", () => {
    expect(selectNewMentions(["a", "b"], [])).toEqual(["a", "b"]);
  });
});
