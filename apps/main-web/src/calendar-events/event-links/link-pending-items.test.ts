// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webRelationsClient } from "../../api/web-api-client.js";
import type { LinkPickerPick } from "../../link-picker/types.js";
import { LINK_CREATE_RETRY_DELAYS_MS } from "./constants.js";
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

const EVENT_PICK: LinkPickerPick = {
  targetType: "calendar-event",
  targetId: "e1",
  familyId: "family-1" as LinkPickerPick["familyId"],
  label: "Dentist",
};

const linkedTo = (targetType: string, targetId: string) => ({
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType,
  targetId,
});

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("linkPendingItems", () => {
  it("links each pending item to the saved event and returns none as failed", async () => {
    const createLink = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue(undefined as never);

    const failed = await linkPendingItems(EVENT_ID, [FILE_PICK, NOTE_PICK]);

    expect(failed).toEqual([]);
    expect(createLink).toHaveBeenNthCalledWith(1, linkedTo("file", "f1"), undefined);
    expect(createLink).toHaveBeenNthCalledWith(2, linkedTo("note", "n1"), undefined);
  });

  it("links a picked calendar event under its family to the saved event", async () => {
    const createLink = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue(undefined as never);

    const failed = await linkPendingItems(EVENT_ID, [EVENT_PICK]);

    expect(failed).toEqual([]);
    expect(createLink).toHaveBeenCalledTimes(1);
    expect(createLink).toHaveBeenCalledWith(linkedTo("calendar-event", "e1"), "family-1");
  });

  it("retries a link the server has not accepted yet and then links it", async () => {
    const createLink = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockRejectedValueOnce(new Error("event not projected yet"))
      .mockResolvedValue(undefined as never);

    const pending = linkPendingItems(EVENT_ID, [FILE_PICK]);
    await vi.runAllTimersAsync();

    expect(await pending).toEqual([]);
    expect(createLink).toHaveBeenCalledTimes(2);
    expect(createLink).toHaveBeenLastCalledWith(linkedTo("file", "f1"), undefined);
  });

  it("returns a calendar event that could not be linked and still links the others", async () => {
    const createLink = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockImplementation(async (input) => {
        if (input.targetType === "calendar-event") {
          throw new Error("not found");
        }
        return undefined as never;
      });

    const pending = linkPendingItems(EVENT_ID, [EVENT_PICK, FILE_PICK]);
    await vi.runAllTimersAsync();

    expect(await pending).toEqual([EVENT_PICK]);
    expect(createLink).toHaveBeenCalledWith(linkedTo("file", "f1"), undefined);
    expect(createLink).toHaveBeenCalledTimes(1 + LINK_CREATE_RETRY_DELAYS_MS.length + 1);
  });

  it("returns the items that could not be linked after the retries and still links the others", async () => {
    const createLink = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockImplementation(async (input) => {
        if (input.targetType === "file") {
          throw new Error("not found");
        }
        return undefined as never;
      });

    const pending = linkPendingItems(EVENT_ID, [FILE_PICK, NOTE_PICK]);
    await vi.runAllTimersAsync();

    expect(await pending).toEqual([FILE_PICK]);
    expect(createLink).toHaveBeenCalledTimes(1 + LINK_CREATE_RETRY_DELAYS_MS.length + 1);
  });
});
