// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toAssigneeOptions } from "./to-assignee-options.js";
import type { ListFamilyMember, ListItemShare } from "./types.js";

const member = (userId: string, displayName: string | null) =>
  ({ userId, displayName }) as ListFamilyMember;

const share = (userId: string, name: string) =>
  ({ sharedWithUserId: userId, sharedWithDisplayName: name }) as ListItemShare;

describe("toAssigneeOptions", () => {
  it("offers every family member of a family list without any share", () => {
    expect(toAssigneeOptions([member("anna", "Anna"), member("ben", "Ben")], [])).toEqual([
      { value: "anna", label: "Anna" },
      { value: "ben", label: "Ben" },
    ]);
  });

  it("merges share recipients and lists each person once", () => {
    const options = toAssigneeOptions(
      [member("anna", "Anna")],
      [share("cara", "Cara"), share("anna", "Anna")],
    );

    expect(options.map((option) => option.value).sort()).toEqual(["anna", "cara"]);
  });

  it("leaves out a member who has no name to show", () => {
    expect(toAssigneeOptions([member("anna", null)], [])).toEqual([]);
  });
});
