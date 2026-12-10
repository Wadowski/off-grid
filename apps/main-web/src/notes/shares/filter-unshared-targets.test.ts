// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { filterUnsharedTargets } from "./filter-unshared-targets.js";
import type { NoteShare, NoteShareTarget } from "./types.js";

const target = (userId: string): NoteShareTarget => ({ userId, displayName: userId });
const share = (sharedWithUserId: string) => ({ sharedWithUserId }) as NoteShare;

describe("filterUnsharedTargets", () => {
  it("drops people who already have a share", () => {
    const result = filterUnsharedTargets(
      [target("ben"), target("cara")],
      [share("ben")],
    );
    expect(result.map((item) => item.userId)).toEqual(["cara"]);
  });
});
