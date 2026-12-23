// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isCoverImage } from "./is-cover-image.js";

describe("isCoverImage", () => {
  it.each(["image/png", "image/jpeg", "image/gif", "image/webp"])("accepts %s", (mimeType) => {
    expect(isCoverImage(mimeType)).toBe(true);
  });

  it.each(["image/svg+xml", "image/heic", "application/pdf", null])("refuses %s", (mimeType) => {
    expect(isCoverImage(mimeType)).toBe(false);
  });
});
