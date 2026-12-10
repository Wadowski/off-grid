// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { beforeEach, describe, expect, it, vi } from "vitest";
import { searchNoteHits } from "../../notes/search-note-hits.js";
import { getSessionState } from "../../session/get-session-state.js";
import type { SessionState } from "../../session/types.js";
import { SEARCH_FETCH_LIMIT } from "../constants.js";
import type { NoteSearchItem } from "../types.js";
import { searchNotes } from "./search-notes.js";

vi.mock("../../notes/search-note-hits.js", () => ({ searchNoteHits: vi.fn() }));
vi.mock("../../session/get-session-state.js", () => ({ getSessionState: vi.fn() }));

const signedInAs = (userId: string): SessionState => ({
  status: "signedIn",
  user: { id: userId, email: "anna@example.test", displayName: "Anna", instanceRole: "user" },
  families: [],
  activeFamilyId: null,
});

const noteItem = { id: "note-1", ownerUserId: "anna", ownerFamilyId: null } as NoteSearchItem;

describe("searchNotes", () => {
  beforeEach(() => {
    vi.mocked(getSessionState).mockReturnValue(signedInAs("anna"));
  });

  it("asks the notes list for the query, the fetch limit and the signal", async () => {
    vi.mocked(searchNoteHits).mockResolvedValue({ items: [], nextCursor: null, total: 0 });
    const controller = new AbortController();

    await searchNotes("dentist", controller.signal);

    expect(searchNoteHits).toHaveBeenCalledWith("dentist", SEARCH_FETCH_LIMIT, controller.signal);
  });

  it("pairs each note with the signed-in viewer", async () => {
    vi.mocked(searchNoteHits).mockResolvedValue({
      items: [noteItem],
      nextCursor: null,
      total: 1,
    });

    const page = await searchNotes("dentist", new AbortController().signal);

    expect(page.items).toEqual([{ note: noteItem, viewerUserId: "anna" }]);
  });

  it("reports more results when the server returns a next cursor", async () => {
    vi.mocked(searchNoteHits).mockResolvedValue({
      items: [noteItem],
      nextCursor: "next",
      total: 30,
    });

    const page = await searchNotes("dentist", new AbortController().signal);

    expect(page.hasMore).toBe(true);
  });

  it("has no viewer when no one is signed in", async () => {
    vi.mocked(getSessionState).mockReturnValue({
      status: "signedOut",
      freshServer: false,
      reason: null,
    });
    vi.mocked(searchNoteHits).mockResolvedValue({
      items: [noteItem],
      nextCursor: null,
      total: 1,
    });

    const page = await searchNotes("dentist", new AbortController().signal);

    expect(page.items[0]?.viewerUserId).toBeNull();
  });
});
