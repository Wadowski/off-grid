// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toCoverFileName } from "./to-cover-file-name.js";

describe("toCoverFileName", () => {
  it("names a cover by its media type only", () => {
    expect(toCoverFileName("image/jpeg")).toBe("cover.jpg");
    expect(toCoverFileName("image/webp")).toBe("cover.webp");
  });

  it("leaves out the extension of a type that has none", () => {
    expect(toCoverFileName("text/plain")).toBe("cover");
  });
});
