// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toFileDriveFamilyId } from "./to-file-drive-family-id.js";
import type { Drive } from "./types.js";

const drive = (id: string, familyId: string | null) => ({ id, familyId }) as unknown as Drive;

describe("toFileDriveFamilyId", () => {
  const drives = [drive("d1", null), drive("d2", "f1")];

  it("returns the family of a family drive", () => {
    expect(toFileDriveFamilyId(drives, "d2" as Drive["id"])).toBe("f1");
  });

  it("returns null for a personal drive", () => {
    expect(toFileDriveFamilyId(drives, "d1" as Drive["id"])).toBeNull();
  });

  it("returns undefined when the drive is not known", () => {
    expect(toFileDriveFamilyId(drives, "d3" as Drive["id"])).toBeUndefined();
  });
});
