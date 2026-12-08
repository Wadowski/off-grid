// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findMentionCandidates } from "./find-mention-candidates.js";

const BEN = { userId: "b0000000-0000-4000-8000-000000000001", displayName: "Ben" };
const ANNA = { userId: "a0000000-0000-4000-8000-000000000002", displayName: "Anna Lee" };
const ANNA_SHORT = { userId: "a0000000-0000-4000-8000-000000000003", displayName: "Anna" };
const AL = { userId: "c0000000-0000-4000-8000-000000000004", displayName: "Al" };
const ALEX = { userId: "d0000000-0000-4000-8000-000000000005", displayName: "Alex" };
const TWIN_ONE = { userId: "e0000000-0000-4000-8000-000000000006", displayName: "Sam" };
const TWIN_TWO = { userId: "f0000000-0000-4000-8000-000000000007", displayName: "sam" };

const audience = [BEN, ANNA, ANNA_SHORT, AL, ALEX];

describe("findMentionCandidates", () => {
  it("finds a mention at the start of the text and after whitespace", () => {
    expect(findMentionCandidates("@Ben please check", audience)).toEqual([BEN.userId]);
    expect(findMentionCandidates("Hi there @Ben", audience)).toEqual([BEN.userId]);
  });

  it("matches the display name case-insensitively", () => {
    expect(findMentionCandidates("@ben and @BEN", audience)).toEqual([BEN.userId]);
  });

  it("accepts a mention followed by punctuation", () => {
    expect(findMentionCandidates("Thanks @Ben, and @Ben.", audience)).toEqual([BEN.userId]);
  });

  it("prefers the longest name", () => {
    expect(findMentionCandidates("@Anna Lee wrote this", audience)).toEqual([ANNA.userId]);
  });

  it("does not match a name that is only the start of a longer word", () => {
    expect(findMentionCandidates("@Benjamin came", audience)).toEqual([]);
  });

  it("does not match an email address", () => {
    expect(findMentionCandidates("write to ben@Ben.example", audience)).toEqual([]);
  });

  it("ignores a name shared by two audience members", () => {
    expect(findMentionCandidates("@Sam is here", [TWIN_ONE, TWIN_TWO])).toEqual([]);
  });

  it("keeps a unique longer name when a shorter name is shared", () => {
    expect(
      findMentionCandidates("@Anna Lee", [ANNA, ANNA_SHORT, { ...ANNA_SHORT, userId: "x" }]),
    ).toEqual([ANNA.userId]);
  });

  it("skips mentions inside inline code and fenced blocks", () => {
    expect(findMentionCandidates("`@Ben` is code", audience)).toEqual([]);
    expect(findMentionCandidates("```\n@Ben\n```\n", audience)).toEqual([]);
  });

  it("returns each mentioned person once", () => {
    expect(findMentionCandidates("@Ben @Ben @Al", audience)).toEqual([BEN.userId, AL.userId]);
  });

  it("returns nothing for a name outside the audience", () => {
    expect(findMentionCandidates("@Carol", audience)).toEqual([]);
  });
});
