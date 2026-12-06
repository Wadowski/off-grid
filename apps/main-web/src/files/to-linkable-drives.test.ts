// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { Drive } from "./types.js";
import { toLinkableDrives } from "./to-linkable-drives.js";

const personal = { id: "drive-personal", familyId: null, name: "Personal" } as unknown as Drive;
const familyOne = {
  id: "drive-family-1",
  familyId: "family-1" as Drive["familyId"],
  name: "Home",
} as unknown as Drive;
const familyTwo = {
  id: "drive-family-2",
  familyId: "family-2" as Drive["familyId"],
  name: "Trips",
} as unknown as Drive;

describe("toLinkableDrives", () => {
  it("offers the personal drive and the event family drive for a family event", () => {
    expect(
      toLinkableDrives([personal, familyOne, familyTwo], "family-1" as Drive["familyId"]),
    ).toEqual([personal, familyOne]);
  });

  it("offers every drive for a personal event", () => {
    expect(toLinkableDrives([personal, familyOne, familyTwo], null)).toEqual([
      personal,
      familyOne,
      familyTwo,
    ]);
  });

  it("offers nothing when only another family drive exists", () => {
    expect(toLinkableDrives([familyTwo], "family-1" as Drive["familyId"])).toEqual([]);
  });
});
