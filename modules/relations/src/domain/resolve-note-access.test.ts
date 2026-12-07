// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { resolveNoteAccess } from "./resolve-note-access.js";

describe("resolveNoteAccess", () => {
  it("gives the owner level to a caller who owns the note, whatever the share", () => {
    expect(resolveNoteAccess(true, null)).toBe("owner");
    expect(resolveNoteAccess(true, "view")).toBe("owner");
  });

  it("gives the share level to a sharee", () => {
    expect(resolveNoteAccess(false, "view")).toBe("view");
    expect(resolveNoteAccess(false, "edit")).toBe("edit");
  });

  it("gives no level to a caller with neither ownership nor a share", () => {
    expect(resolveNoteAccess(false, null)).toBeNull();
  });
});
