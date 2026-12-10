// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { resolveSelection } from "./resolve-selection.js";

describe("resolveSelection", () => {
  it("reads the selection from the mounted textarea", () => {
    const element = { selectionStart: 2, selectionEnd: 5 } as HTMLTextAreaElement;
    expect(resolveSelection(element, null, 10)).toEqual({ start: 2, end: 5 });
  });

  it("falls back to the remembered selection when no textarea is mounted", () => {
    expect(resolveSelection(null, { start: 1, end: 3 }, 10)).toEqual({ start: 1, end: 3 });
  });

  it("falls back to the end of the text when nothing is remembered", () => {
    expect(resolveSelection(null, null, 10)).toEqual({ start: 10, end: 10 });
  });
});
