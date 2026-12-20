// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isNewerVersionAvailable } from "./is-newer-version-available.js";

describe("isNewerVersionAvailable", () => {
  it("is true only when the latest version is above the pinned one", () => {
    expect(isNewerVersionAvailable(1, 2)).toBe(true);
    expect(isNewerVersionAvailable(2, 2)).toBe(false);
  });
});
