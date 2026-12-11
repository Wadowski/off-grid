// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import type { SearchNavigation, SearchResultItem } from "../types.js";
import { openNoteResult } from "./open-note-result.js";

const noteItem = (target: SearchResultItem["target"]): SearchResultItem => ({
  sourceId: "notes",
  key: "notes:note-1",
  title: "Dentist questions",
  subtitle: null,
  iconKind: "note",
  target,
});

const navigationFor = () => {
  const navigateTo = vi.fn<(path: string) => void>();
  const navigation: SearchNavigation = { openEvent: vi.fn(), navigateTo };
  return { navigation, navigateTo };
};

describe("openNoteResult", () => {
  it("opens a personal note at its notes route", () => {
    const { navigation, navigateTo } = navigationFor();

    openNoteResult(
      noteItem({ kind: "note", noteId: "note-1", owner: "personal", folder: "all" }),
      navigation,
    );

    expect(navigateTo).toHaveBeenCalledWith("/notes/personal/all/note-1");
  });

  it("opens a family note under the family id", () => {
    const { navigation, navigateTo } = navigationFor();

    openNoteResult(
      noteItem({ kind: "note", noteId: "note-1", owner: "family-1", folder: "all" }),
      navigation,
    );

    expect(navigateTo).toHaveBeenCalledWith("/notes/family-1/all/note-1");
  });

  it("opens a shared note under the sharer", () => {
    const { navigation, navigateTo } = navigationFor();

    openNoteResult(
      noteItem({ kind: "note", noteId: "note-1", owner: "shared", folder: "sharer-user" }),
      navigation,
    );

    expect(navigateTo).toHaveBeenCalledWith("/notes/shared/sharer-user/note-1");
  });

  it("ignores a result that is not a note", () => {
    const { navigation, navigateTo } = navigationFor();

    openNoteResult(
      { ...noteItem({ kind: "event", eventId: "event-1" }), sourceId: "events" },
      navigation,
    );

    expect(navigateTo).not.toHaveBeenCalled();
  });
});
