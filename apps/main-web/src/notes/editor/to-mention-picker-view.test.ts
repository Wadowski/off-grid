// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { MentionQuery, NoteMentionables } from "../types.js";
import { toMentionPickerView } from "./to-mention-picker-view.js";

const QUERY: MentionQuery = { start: 0, caret: 1, query: "" };
const ready = (people: NoteMentionables["people"]): NoteMentionables => ({
  status: "ready",
  people,
});
const BEN = { userId: "ben", displayName: "Ben" };
const DORA = { userId: "dora", displayName: "Dora" };

describe("toMentionPickerView", () => {
  it("is closed when there is no query", () => {
    expect(toMentionPickerView(null, ready([BEN]), true)).toEqual({ kind: "closed" });
  });

  it("is closed when the picker is not enabled", () => {
    expect(toMentionPickerView(QUERY, ready([BEN]), false)).toEqual({ kind: "closed" });
  });

  it("is closed silently when the people could not be loaded", () => {
    expect(toMentionPickerView(QUERY, { status: "failed", people: [] }, true)).toEqual({
      kind: "closed",
    });
  });

  it("shows the loading caption while the people are loading", () => {
    expect(toMentionPickerView(QUERY, { status: "loading", people: [] }, true)).toEqual({
      kind: "loading",
    });
  });

  it("shows the no-one caption when the audience is empty", () => {
    expect(toMentionPickerView(QUERY, ready([]), true)).toEqual({ kind: "noOne" });
  });

  it("lists the people matching the query", () => {
    expect(
      toMentionPickerView({ start: 0, caret: 3, query: "do" }, ready([BEN, DORA]), true),
    ).toEqual({ kind: "list", items: [{ person: DORA, sharesName: false }] });
  });

  it("is closed when no one matches the query", () => {
    expect(toMentionPickerView({ start: 0, caret: 4, query: "zzz" }, ready([BEN]), true)).toEqual({
      kind: "closed",
    });
  });

  it("marks each person whose name is shared with someone else", () => {
    const twinBen = { userId: "ben-2", displayName: "ben" };
    expect(toMentionPickerView(QUERY, ready([BEN, twinBen]), true)).toEqual({
      kind: "list",
      items: [
        { person: BEN, sharesName: true },
        { person: twinBen, sharesName: true },
      ],
    });
  });
});
