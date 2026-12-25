// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { replaceInlineCode } from "./replace-inline-code.js";

const blankSpan = (spanLength: number) => " ".repeat(spanLength);
const oneSpace = () => " ";

describe("replaceInlineCode", () => {
  it("replaces each closed code span with the length of the whole span", () => {
    expect(replaceInlineCode("Pasta `Ben` here", blankSpan)).toBe("Pasta       here");
  });

  it("replaces each closed code span with a single space when the replacement ignores the length", () => {
    expect(replaceInlineCode("Pasta `Ben` here", oneSpace)).toBe("Pasta   here");
  });

  it("matches a run of backticks only with a run of the same length", () => {
    expect(replaceInlineCode("``a`b``", oneSpace)).toBe(" ");
  });

  it("keeps an opening run that is never closed", () => {
    expect(replaceInlineCode("`Pasta @Ben", blankSpan)).toBe("`Pasta @Ben");
    expect(replaceInlineCode("`Pasta @Ben", oneSpace)).toBe("`Pasta @Ben");
  });

  it("returns the line unchanged when it has no backtick", () => {
    expect(replaceInlineCode("Pasta", oneSpace)).toBe("Pasta");
  });
});
