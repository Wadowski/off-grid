// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { resolveNoteAccess } from "./resolve-note-access.js";

describe("resolveNoteAccess", () => {
  it("gives the owner of a personal note manage access", () => {
    expect(resolveNoteAccess({ ownerUserId: "u1", ownerFamilyId: null }, "u1", null)).toBe(
      "manage",
    );
  });

  it("gives a family member edit access to a family note, not manage", () => {
    expect(resolveNoteAccess({ ownerUserId: null, ownerFamilyId: "f1" }, "u2", null)).toBe("edit");
  });

  it("gives the creator of a family note edit access, not manage", () => {
    expect(resolveNoteAccess({ ownerUserId: "u2", ownerFamilyId: "f1" }, "u2", null)).toBe("edit");
  });

  it("gives an edit share edit access to a family note, not manage", () => {
    expect(resolveNoteAccess({ ownerUserId: null, ownerFamilyId: "f1" }, "u3", "edit")).toBe(
      "edit",
    );
  });

  it("gives a stranger without a share no access to a personal note", () => {
    expect(resolveNoteAccess({ ownerUserId: "u1", ownerFamilyId: null }, "u2", null)).toBe("view");
  });

  it("uses the share access for a person the note is shared with", () => {
    expect(resolveNoteAccess({ ownerUserId: "u1", ownerFamilyId: null }, "u2", "view")).toBe(
      "view",
    );
  });

  it("keeps the owner manage access over a share", () => {
    expect(resolveNoteAccess({ ownerUserId: "u1", ownerFamilyId: null }, "u1", "view")).toBe(
      "manage",
    );
  });
});
