// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toSharedSharerPath } from "./to-shared-sharer-path.js";

describe("toSharedSharerPath", () => {
  it("builds the sharer notes path under the shared owner", () => {
    expect(toSharedSharerPath("user-1")).toBe("/notes/shared/user-1");
  });
});
