// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findMentionQuery } from "./find-mention-query.js";

const queryAtEnd = (content: string) => findMentionQuery(content, content.length);

describe("findMentionQuery", () => {
  it("opens at the start of the text with an empty query", () => {
    expect(queryAtEnd("@")).toEqual({ start: 0, caret: 1, query: "" });
  });

  it("opens after a space and reads the typed query", () => {
    expect(queryAtEnd("Pasta @Be")).toEqual({ start: 6, caret: 9, query: "Be" });
  });

  it("opens after punctuation", () => {
    expect(queryAtEnd("(@Be")).toEqual({ start: 1, caret: 4, query: "Be" });
  });

  it("does not open after a letter, digit or underscore", () => {
    expect(queryAtEnd("mail@Be")).toBeNull();
    expect(queryAtEnd("a1@Be")).toBeNull();
    expect(queryAtEnd("x_@Be")).toBeNull();
  });

  it("keeps spaces in the query so that a two-word name can be filtered", () => {
    expect(queryAtEnd("@Ben No")).toEqual({ start: 0, caret: 7, query: "Ben No" });
  });

  it("does not open across a newline", () => {
    expect(queryAtEnd("Pasta\n@Be")).toEqual({ start: 6, caret: 9, query: "Be" });
    expect(findMentionQuery("@Be\nmore", 3)).toEqual({ start: 0, caret: 3, query: "Be" });
    expect(findMentionQuery("@Be\nmore", 5)).toBeNull();
  });

  it("closes once the query is longer than 50 characters", () => {
    expect(queryAtEnd(`@${"a".repeat(50)}`)).not.toBeNull();
    expect(queryAtEnd(`@${"a".repeat(51)}`)).toBeNull();
  });

  it("is closed when the caret is before the at sign", () => {
    expect(findMentionQuery("Pasta @Ben", 3)).toBeNull();
  });

  it("does not open inside an inline code span", () => {
    expect(queryAtEnd("`Pasta @Be`")).toBeNull();
    expect(queryAtEnd("`Pasta` @Be")).toEqual({ start: 8, caret: 11, query: "Be" });
  });

  it("opens inside an inline code span that is never closed", () => {
    expect(queryAtEnd("`Pasta @Be")).toEqual({ start: 7, caret: 10, query: "Be" });
  });

  it("does not open inside a fenced code block", () => {
    expect(queryAtEnd("```\nPasta @Be\n")).toBeNull();
    expect(queryAtEnd("```\n@Be\n```\n@Be")).toEqual({ start: 12, caret: 15, query: "Be" });
  });

  it("does not open on the line that opens a fence", () => {
    expect(queryAtEnd("```@Be")).toBeNull();
  });
});
