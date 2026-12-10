// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { NOTE_TITLE_MAX_LENGTH } from "@offgrid/contracts";
import { toCopyTitle } from "./to-copy-title.js";

const formatCopy = (title: string) => `Copy of ${title}`;

describe("toCopyTitle", () => {
  it("prefixes the title with the copy wording", () => {
    expect(toCopyTitle("Gift ideas", formatCopy, "Copy of untitled note")).toBe(
      "Copy of Gift ideas",
    );
  });

  it("uses the untitled wording when the title is empty", () => {
    expect(toCopyTitle("   ", formatCopy, "Copy of untitled note")).toBe("Copy of untitled note");
  });

  it("truncates a long title so the copy title stays within the limit", () => {
    const copy = toCopyTitle("x".repeat(NOTE_TITLE_MAX_LENGTH), formatCopy, "untitled");
    expect(copy.length).toBe(NOTE_TITLE_MAX_LENGTH);
    expect(copy.startsWith("Copy of x")).toBe(true);
  });
});
