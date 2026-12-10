// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toSavedSnapshot } from "./to-saved-snapshot.js";

describe("toSavedSnapshot", () => {
  const previous = { title: "Gift ideas", content: "Wooden spoon", version: 3 };

  it("takes the requested title and content and the new version", () => {
    expect(toSavedSnapshot(previous, { content: "Wooden spoon and a scarf" }, 4)).toEqual({
      title: "Gift ideas",
      content: "Wooden spoon and a scarf",
      version: 4,
    });
  });

  it("keeps the previous values for fields the request did not send", () => {
    expect(toSavedSnapshot(previous, { title: "Birthday" }, 5)).toEqual({
      title: "Birthday",
      content: "Wooden spoon",
      version: 5,
    });
  });
});
