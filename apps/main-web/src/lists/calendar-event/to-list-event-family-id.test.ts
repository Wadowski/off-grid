// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { toListEventFamilyId } from "./to-list-event-family-id.js";

const FAMILY_ID = "5a2b9c8d-7e6f-4a1b-9c2d-3e4f5a6b7c8d";

const calendar = (id: string, familyId: string | null, managedByModule: string | null = null) =>
  calendarSchema.parse({
    id,
    name: "Calendar",
    color: "teal",
    familyId,
    isDefault: false,
    managedByModule,
  });

const personal = calendar("1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b", null);
const family = calendar("3b4c5d6e-7f80-4192-8c3d-2e3f4a5b6c7d", FAMILY_ID);

describe("toListEventFamilyId", () => {
  it("uses the family of the chosen calendar first", () => {
    expect(toListEventFamilyId(family, "list-family")).toBe(FAMILY_ID);
  });

  it("uses the list's family for a personal calendar", () => {
    expect(toListEventFamilyId(personal, "list-family")).toBe("list-family");
    expect(toListEventFamilyId(undefined, "list-family")).toBe("list-family");
  });

  it("gives no family without either", () => {
    expect(toListEventFamilyId(personal, null)).toBeUndefined();
  });
});
