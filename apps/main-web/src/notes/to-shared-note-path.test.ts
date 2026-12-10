// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toSharedNotePath } from "./to-shared-note-path.js";

describe("toSharedNotePath", () => {
  it("builds the reader path under the shared owner, the sharer and the note", () => {
    expect(toSharedNotePath("user-1", "note-2")).toBe("/notes/shared/user-1/note-2");
  });
});
