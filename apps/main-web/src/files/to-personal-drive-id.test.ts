// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { driveSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { toPersonalDriveId } from "./to-personal-drive-id.js";

const PERSONAL = driveSchema.parse({
  id: "3a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
  familyId: null,
  name: "Personal",
  createdAt: "2026-01-01T00:00:00.000Z",
});
const FAMILY = driveSchema.parse({
  id: "5c6d7e8f-9a0b-4c1d-8e2f-3a4b5c6d7e8f",
  familyId: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  name: "The Smiths",
  createdAt: "2026-01-02T00:00:00.000Z",
});

describe("toPersonalDriveId", () => {
  it("returns the personal drive when it is listed first", () => {
    expect(toPersonalDriveId([PERSONAL, FAMILY])).toBe(PERSONAL.id);
  });

  it("returns the personal drive when family drives are listed first", () => {
    expect(toPersonalDriveId([FAMILY, PERSONAL])).toBe(PERSONAL.id);
  });

  it("returns null when only family drives are listed", () => {
    expect(toPersonalDriveId([FAMILY])).toBeNull();
  });

  it("returns null when no drives are listed", () => {
    expect(toPersonalDriveId([])).toBeNull();
  });
});
