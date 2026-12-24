// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { LIST_TITLE_MAX_LENGTH } from "./constants.js";
import { listTitleSchema } from "./list-title-schema.js";

describe("listTitleSchema", () => {
  it("accepts a title up to the limit and refuses a longer one", () => {
    expect(listTitleSchema.safeParse("a".repeat(LIST_TITLE_MAX_LENGTH)).success).toBe(true);
    expect(listTitleSchema.safeParse("a".repeat(LIST_TITLE_MAX_LENGTH + 1)).success).toBe(false);
  });
});
