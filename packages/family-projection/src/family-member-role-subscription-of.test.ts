// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
} from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { familyMemberRoleSubscriptionOf } from "./family-member-role-subscription-of.js";

describe("familyMemberRoleSubscriptionOf", () => {
  it("names the subscriber after its module, runs it as that module and halts", () => {
    const subscription = familyMemberRoleSubscriptionOf("notes");

    expect(subscription.name).toBe("notes-family-member-role");
    expect(subscription.runAs).toBe("notes");
    expect(subscription.onFailure).toBe("halt");
  });

  it("delivers the joined, updated and removed events", () => {
    expect(familyMemberRoleSubscriptionOf("lists").events).toEqual([
      familyMemberAddedV1,
      familyMemberUpdatedV1,
      familyMemberRemovedV1,
    ]);
  });
});
