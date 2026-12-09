// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toValidTags } from "./to-valid-tags.js";

describe("toValidTags", () => {
  it("keeps lowercase tags and drops invalid ones", () => {
    expect(toValidTags(["recipes", "Bad Tag", "", "gift-2"])).toEqual(["recipes", "gift-2"]);
  });
});
