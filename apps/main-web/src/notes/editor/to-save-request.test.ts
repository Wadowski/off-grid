// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toSaveRequest } from "./to-save-request.js";

const saved = { title: "Gift ideas", content: "Wooden spoon", version: 3 };

describe("toSaveRequest", () => {
  it("returns null when the draft matches the saved note", () => {
    expect(toSaveRequest({ title: "Gift ideas", content: "Wooden spoon" }, saved)).toBeNull();
  });

  it("sends only the changed content with the expected version", () => {
    expect(
      toSaveRequest({ title: "Gift ideas", content: "Wooden spoon and a scarf" }, saved),
    ).toEqual({
      expectedVersion: 3,
      content: "Wooden spoon and a scarf",
    });
  });

  it("sends only the changed title", () => {
    expect(toSaveRequest({ title: "Birthday", content: "Wooden spoon" }, saved)).toEqual({
      expectedVersion: 3,
      title: "Birthday",
    });
  });

  it("sends both fields when both changed", () => {
    expect(toSaveRequest({ title: "", content: "x" }, saved)).toEqual({
      expectedVersion: 3,
      title: "",
      content: "x",
    });
  });
});
