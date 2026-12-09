// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isSearchShortcut } from "./is-search-shortcut.js";

const keyEvent = (init: KeyboardEventInit): KeyboardEvent => new KeyboardEvent("keydown", init);

describe("isSearchShortcut", () => {
  it("accepts Ctrl+K and Cmd+K in either letter case", () => {
    expect(isSearchShortcut(keyEvent({ key: "k", ctrlKey: true }))).toBe(true);
    expect(isSearchShortcut(keyEvent({ key: "k", metaKey: true }))).toBe(true);
    expect(isSearchShortcut(keyEvent({ key: "K", ctrlKey: true }))).toBe(true);
  });

  it("rejects the bare key and the other combinations", () => {
    expect(isSearchShortcut(keyEvent({ key: "k" }))).toBe(false);
    expect(isSearchShortcut(keyEvent({ key: "K", ctrlKey: true, shiftKey: true }))).toBe(false);
    expect(isSearchShortcut(keyEvent({ key: "k", ctrlKey: true, altKey: true }))).toBe(false);
    expect(isSearchShortcut(keyEvent({ key: "j", ctrlKey: true }))).toBe(false);
    expect(isSearchShortcut(keyEvent({ key: "k", ctrlKey: true, metaKey: true }))).toBe(false);
  });
});
