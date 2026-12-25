// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { splitMentions } from "./split-mentions.js";

describe("splitMentions", () => {
  it("returns the whole text as plain text when no name matches", () => {
    expect(splitMentions("Buy pasta", ["Ben"])).toEqual([{ kind: "text", value: "Buy pasta" }]);
  });

  it("turns a mention into a segment and keeps the text around it", () => {
    expect(splitMentions("@Ben please buy", ["Ben"])).toEqual([
      { kind: "mention", name: "Ben" },
      { kind: "text", value: " please buy" },
    ]);
  });

  it("matches a name case-insensitively and keeps the name as it is stored", () => {
    expect(splitMentions("hi @BEN", ["Ben"])).toEqual([
      { kind: "text", value: "hi " },
      { kind: "mention", name: "BEN" },
    ]);
  });

  it("prefers the longest name", () => {
    expect(splitMentions("@Ben Nowak", ["Ben", "Ben Nowak"])).toEqual([
      { kind: "mention", name: "Ben Nowak" },
    ]);
  });

  it("needs the name to end at a non-name character", () => {
    expect(splitMentions("@Benedict", ["Ben"])).toEqual([{ kind: "text", value: "@Benedict" }]);
  });

  it("needs the at sign to follow whitespace or punctuation", () => {
    expect(splitMentions("mail@Ben", ["Ben"])).toEqual([{ kind: "text", value: "mail@Ben" }]);
    expect(splitMentions("(@Ben)", ["Ben"])).toEqual([
      { kind: "text", value: "(" },
      { kind: "mention", name: "Ben" },
      { kind: "text", value: ")" },
    ]);
  });

  it("leaves an ambiguous name as plain text", () => {
    expect(splitMentions("@Ben", ["Ben", "ben"])).toEqual([{ kind: "text", value: "@Ben" }]);
  });

  it("matches the same examples as the server", () => {
    expect(splitMentions("@Ben please buy the pasta", ["Ben"])).toEqual([
      { kind: "mention", name: "Ben" },
      { kind: "text", value: " please buy the pasta" },
    ]);
  });
});
