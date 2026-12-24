// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { folderNotesGridStyle } from "./styles.js";

describe("folderNotesGridStyle", () => {
  it("flows the note cards into as many columns as fit, each at least 10rem wide", () => {
    expect(folderNotesGridStyle.gridTemplateColumns).toBe("repeat(auto-fit, minmax(10rem, 1fr))");
  });
});
