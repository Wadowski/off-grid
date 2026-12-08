// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { deriveTags } from "./derive-tags.js";

describe("deriveTags", () => {
  it("returns a tag written after whitespace", () => {
    expect(deriveTags("Sunday breakfast #recipes")).toEqual(["recipes"]);
  });

  it("lowercases the tag", () => {
    expect(deriveTags("Sunday breakfast #Recipes")).toEqual(["recipes"]);
  });

  it("counts a tag at the start of the text", () => {
    expect(deriveTags("#recipes for Sunday")).toEqual(["recipes"]);
  });

  it("ignores a hash inside a word", () => {
    expect(deriveTags("Room c#4 is free")).toEqual([]);
  });

  it("ignores a tag in a code span", () => {
    expect(deriveTags("Run `echo #notatag` to test")).toEqual([]);
  });

  it("ignores a tag in a code block", () => {
    expect(deriveTags("Shell tips\n```\necho #notatag\n```\n")).toEqual([]);
  });

  it("reads a tag after a code block", () => {
    expect(deriveTags("```\nx\n```\n#after")).toEqual(["after"]);
  });

  it("keeps a tag of exactly 50 characters", () => {
    const name = "a".repeat(50);
    expect(deriveTags(`#${name}`)).toEqual([name]);
  });

  it("ignores a tag of 51 characters", () => {
    expect(deriveTags(`#${"a".repeat(51)}`)).toEqual([]);
  });

  it("returns each tag once", () => {
    expect(deriveTags("#food and #food again #Food")).toEqual(["food"]);
  });

  it("accepts underscores and hyphens", () => {
    expect(deriveTags("#week_end #to-do")).toEqual(["week_end", "to-do"]);
  });

  it("ends a tag before punctuation", () => {
    expect(deriveTags("#a, #b. #c! #d? #e; #f:")).toEqual(["a", "b", "c", "d", "e", "f"]);
  });

  it("ends a tag before a closing bracket", () => {
    expect(deriveTags("Sunday (#breakfast)")).toEqual([]);
    expect(deriveTags("Sunday #breakfast)")).toEqual(["breakfast"]);
  });

  it("ends a tag where the next hash starts a word", () => {
    expect(deriveTags("#a#b")).toEqual(["a"]);
  });

  it("ignores a tag that continues into an accented letter", () => {
    expect(deriveTags("#café and #tea")).toEqual(["tea"]);
  });

  it("ignores a tag written in non-Latin letters", () => {
    expect(deriveTags("#日本語 #カフェ #Привет")).toEqual([]);
  });

  it("reads a tag in a text with non-Latin letters", () => {
    expect(deriveTags("Ünïcode text #tag")).toEqual(["tag"]);
  });

  it("handles a long text in one pass", () => {
    const text = "#tag ".repeat(20000);
    expect(deriveTags(text)).toEqual(["tag"]);
  });
});
