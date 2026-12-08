// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { userCreatedV1, userProfileUpdatedV1 } from "@offgrid/contracts";
import { describe, expect, it, vi } from "vitest";
import { userNameSubscriptionsOf } from "./user-name-subscriptions-of.js";
import type { UserNameChange } from "./types.js";

const event = { payload: { userId: "u1", displayName: "Anna" }, sourceVersion: 2 } as never;
const context = { tx: {} } as never;

describe("userNameSubscriptionsOf", () => {
  it("names both subscribers after the prefix and runs them as the module", () => {
    const { created, profileUpdated } = userNameSubscriptionsOf({
      prefix: "notes-user-directory",
      runAs: "notes",
      onFailure: "halt",
      handle: async () => {},
    });

    expect(created.name).toBe("notes-user-directory-from-user-created");
    expect(created.event).toBe(userCreatedV1);
    expect(profileUpdated.name).toBe("notes-user-directory-from-user-profile-updated");
    expect(profileUpdated.event).toBe(userProfileUpdatedV1);
    expect(created.runAs).toBe("notes");
    expect(created.onFailure).toBe("halt");
  });

  it("leaves the failure policy to the bus when none is given", () => {
    const { created } = userNameSubscriptionsOf({
      prefix: "family-account-name",
      runAs: "family",
      handle: async () => {},
    });

    expect(created.onFailure).toBeUndefined();
  });

  it("hands the mapped change and the context to the handler", async () => {
    const handle = vi.fn<(change: UserNameChange) => Promise<void>>(async () => {});
    const { created, profileUpdated } = userNameSubscriptionsOf({
      prefix: "p",
      runAs: "m",
      handle,
    });

    await created.handler(event, context);
    await profileUpdated.handler(event, context);

    const expected = { userId: "u1", displayName: "Anna", sourceVersion: 2 };
    expect(handle).toHaveBeenNthCalledWith(1, expected, context);
    expect(handle).toHaveBeenNthCalledWith(2, expected, context);
  });
});
