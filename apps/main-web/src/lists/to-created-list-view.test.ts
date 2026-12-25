// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toCreatedListView } from "./to-created-list-view.js";

const shopping = { listType: "shopping", ownerFamilyId: null } as const;
const familyList = { listType: "general", ownerFamilyId: "f1" } as const;

describe("toCreatedListView", () => {
  it("stays in a view the new list belongs to", () => {
    expect(toCreatedListView("shopping", shopping)).toBe("shopping");
    expect(toCreatedListView("personal", shopping)).toBe("personal");
    expect(toCreatedListView("family-f1", familyList)).toBe("family-f1");
    expect(toCreatedListView("general", familyList)).toBe("general");
  });

  it("goes to all lists when the new list belongs elsewhere", () => {
    expect(toCreatedListView("general", shopping)).toBe("all");
    expect(toCreatedListView("family-f2", familyList)).toBe("all");
    expect(toCreatedListView("personal", familyList)).toBe("all");
    expect(toCreatedListView("all", shopping)).toBe("all");
  });
});
