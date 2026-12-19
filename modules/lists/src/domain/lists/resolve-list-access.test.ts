// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { resolveListAccess } from "./resolve-list-access.js";

const OWNER = "owner-1";
const SHAREE = "sharee-1";
const FAMILY = "family-1";

describe("resolveListAccess", () => {
  it("gives the owner of a personal list manage", () => {
    expect(resolveListAccess({ ownerUserId: OWNER, ownerFamilyId: null }, OWNER, false, null)).toBe(
      "manage",
    );
  });

  it("gives a family member of a family list manage, with or without a share", () => {
    expect(
      resolveListAccess({ ownerUserId: null, ownerFamilyId: FAMILY }, SHAREE, true, null),
    ).toBe("manage");
  });

  it("gives a sharee the access of their share", () => {
    const owner = { ownerUserId: OWNER, ownerFamilyId: null };

    expect(resolveListAccess(owner, SHAREE, false, "view")).toBe("view");
    expect(resolveListAccess(owner, SHAREE, false, "edit")).toBe("edit");
  });

  it("gives nothing to a stranger", () => {
    expect(
      resolveListAccess({ ownerUserId: OWNER, ownerFamilyId: null }, SHAREE, false, null),
    ).toBeNull();
    expect(
      resolveListAccess({ ownerUserId: null, ownerFamilyId: FAMILY }, SHAREE, false, null),
    ).toBeNull();
  });

  it("does not let a family share count as a family membership", () => {
    expect(
      resolveListAccess({ ownerUserId: null, ownerFamilyId: FAMILY }, SHAREE, false, "view"),
    ).toBe("view");
  });
});
