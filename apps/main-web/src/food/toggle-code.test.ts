// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toggleCode } from "./toggle-code.js";

describe("toggleCode", () => {
  it("adds a code that is not selected and removes one that is", () => {
    expect(toggleCode(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleCode(["a", "b"], "a")).toEqual(["b"]);
  });
});
