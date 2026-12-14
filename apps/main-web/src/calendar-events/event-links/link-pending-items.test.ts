// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it, vi } from "vitest";
import { webRelationsClient } from "../../api/web-api-client.js";
import type { LinkPickerPick } from "../../link-picker/types.js";
import { linkPendingItems } from "./link-pending-items.js";

const EVENT_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f";
const FILE_PICK: LinkPickerPick = {
  targetType: "file",
  targetId: "f1",
  familyId: null,
  label: "Plan.pdf",
};
const NOTE_PICK: LinkPickerPick = {
  targetType: "note",
  targetId: "n1",
  familyId: null,
  label: "Menu",
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("linkPendingItems", () => {
  it("links each pending item to the saved event and returns none as failed", async () => {
    const createLink = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue(undefined as never);

    const failed = await linkPendingItems(EVENT_ID, [FILE_PICK, NOTE_PICK]);

    expect(failed).toEqual([]);
    expect(createLink).toHaveBeenNthCalledWith(
      1,
      { sourceType: "calendar-event", sourceId: EVENT_ID, targetType: "file", targetId: "f1" },
      undefined,
    );
    expect(createLink).toHaveBeenNthCalledWith(
      2,
      { sourceType: "calendar-event", sourceId: EVENT_ID, targetType: "note", targetId: "n1" },
      undefined,
    );
  });

  it("returns the items that could not be linked and still links the others", async () => {
    vi.spyOn(webRelationsClient, "createCrossEntityLink")
      .mockRejectedValueOnce(new Error("not found"))
      .mockResolvedValueOnce(undefined as never);

    const failed = await linkPendingItems(EVENT_ID, [FILE_PICK, NOTE_PICK]);

    expect(failed).toEqual([FILE_PICK]);
  });
});
