// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isLinkShortcut } from "./is-link-shortcut.js";

describe("isLinkShortcut", () => {
  it("accepts Ctrl or Meta with K in either case", () => {
    expect(isLinkShortcut({ key: "k", ctrlKey: true, metaKey: false })).toBe(true);
    expect(isLinkShortcut({ key: "K", ctrlKey: false, metaKey: true })).toBe(true);
  });

  it("rejects K without a modifier and other keys with a modifier", () => {
    expect(isLinkShortcut({ key: "k", ctrlKey: false, metaKey: false })).toBe(false);
    expect(isLinkShortcut({ key: "b", ctrlKey: true, metaKey: false })).toBe(false);
  });
});
