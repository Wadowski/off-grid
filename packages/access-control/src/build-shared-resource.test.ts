// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { buildSharedResource } from "./build-shared-resource.js";
import { buildUserGroup } from "./build-user-group.js";
import { can } from "./can.js";
import { buildSubject } from "./build-subject.js";
import { highestAccess } from "./highest-access.js";

describe("buildSharedResource", () => {
  const owner = buildUserGroup("alice");
  const bob = buildSubject({ userId: "bob", groups: [buildUserGroup("bob")] });

  it("gives the sharee the level of their share", () => {
    const resource = buildSharedResource(owner, [{ sharedWithUserId: "bob", access: "view" }]);
    expect(highestAccess(bob, resource)).toBe("view");
    expect(can(bob, "edit", resource)).toBe(false);
  });

  it("gives an edit sharee edit but not manage", () => {
    const resource = buildSharedResource(owner, [{ sharedWithUserId: "bob", access: "edit" }]);
    expect(can(bob, "edit", resource)).toBe(true);
    expect(can(bob, "manage", resource)).toBe(false);
  });

  it("drops a manage share because manage is never grantable", () => {
    const resource = buildSharedResource(owner, [{ sharedWithUserId: "bob", access: "manage" }]);
    expect(resource.grants).toEqual([]);
    expect(highestAccess(bob, resource)).toBeUndefined();
  });

  it("gives no grant to a user who has no share", () => {
    const resource = buildSharedResource(owner, [{ sharedWithUserId: "carol", access: "edit" }]);
    expect(highestAccess(bob, resource)).toBeUndefined();
  });
});
