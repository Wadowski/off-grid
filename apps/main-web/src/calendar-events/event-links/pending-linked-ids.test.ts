// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { LinkPickerPick } from "../../link-picker/types.js";
import { pendingLinkedIds } from "./pending-linked-ids.js";

const PICKS: LinkPickerPick[] = [
  { targetType: "file", targetId: "f1", familyId: null, label: "Plan.pdf" },
  { targetType: "note", targetId: "n1", familyId: null, label: "Weekly menu" },
  { targetType: "calendar-event", targetId: "e1", familyId: null, label: "Dentist" },
];

describe("pendingLinkedIds", () => {
  it("returns the ids of the pending picks of the given type only", () => {
    expect([...pendingLinkedIds(PICKS, "file")]).toEqual(["f1"]);
    expect([...pendingLinkedIds(PICKS, "note")]).toEqual(["n1"]);
    expect([...pendingLinkedIds(PICKS, "calendar-event")]).toEqual(["e1"]);
  });
});
