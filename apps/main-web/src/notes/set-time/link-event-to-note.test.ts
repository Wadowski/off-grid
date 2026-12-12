// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyIdSchema } from "@offgrid/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { webRelationsClient } from "../../api/web-api-client.js";
import { notifyNotesChanged } from "../notify-notes-changed.js";
import { linkEventToNote } from "./link-event-to-note.js";

vi.mock("../../api/web-api-client.js", () => ({
  webRelationsClient: { createCrossEntityLink: vi.fn() },
}));

vi.mock("../notify-notes-changed.js", () => ({
  notifyNotesChanged: vi.fn(),
}));

const NOTE_ID = "6d7e8f90-a1b2-4c3d-8e4f-5a6b7c8d9e0f";
const EVENT_ID = "7e8f9a0b-b2c3-4d4e-9f5a-6b7c8d9e0f1a";
const FAMILY_ID = familyIdSchema.parse("5a2b9c8d-7e6f-4a1b-9c2d-3e4f5a6b7c8d");

describe("linkEventToNote", () => {
  afterEach(() => {
    vi.mocked(webRelationsClient.createCrossEntityLink).mockReset();
    vi.mocked(notifyNotesChanged).mockReset();
  });

  it("links the note to the event from the note's side without a family for a personal note", async () => {
    vi.mocked(webRelationsClient.createCrossEntityLink).mockResolvedValue({} as never);

    await linkEventToNote(NOTE_ID, EVENT_ID, null);

    expect(webRelationsClient.createCrossEntityLink).toHaveBeenCalledWith(
      { sourceType: "note", sourceId: NOTE_ID, targetType: "calendar-event", targetId: EVENT_ID },
      undefined,
    );
  });

  it("passes the note's family for a family note", async () => {
    vi.mocked(webRelationsClient.createCrossEntityLink).mockResolvedValue({} as never);

    await linkEventToNote(NOTE_ID, EVENT_ID, FAMILY_ID);

    expect(webRelationsClient.createCrossEntityLink).toHaveBeenCalledWith(
      { sourceType: "note", sourceId: NOTE_ID, targetType: "calendar-event", targetId: EVENT_ID },
      FAMILY_ID,
    );
  });

  it("tells the notes lists to reload once the link is created", async () => {
    vi.mocked(webRelationsClient.createCrossEntityLink).mockResolvedValue({} as never);

    await linkEventToNote(NOTE_ID, EVENT_ID, null);

    expect(notifyNotesChanged).toHaveBeenCalledTimes(1);
  });

  it("rejects when the link call fails and does not tell the lists to reload", async () => {
    vi.mocked(webRelationsClient.createCrossEntityLink).mockRejectedValue(new Error("down"));

    await expect(linkEventToNote(NOTE_ID, EVENT_ID, null)).rejects.toThrow("down");
    expect(notifyNotesChanged).not.toHaveBeenCalled();
  });
});
