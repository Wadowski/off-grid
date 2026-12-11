// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toNoteLinkPath } from "./to-note-link-path.js";

describe("toNoteLinkPath", () => {
  it("opens a linked note in the all-notes view of the personal owner", () => {
    expect(toNoteLinkPath("note-1")).toBe("/notes/personal/all/note-1");
  });
});
