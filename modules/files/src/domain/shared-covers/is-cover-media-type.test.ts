// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isCoverMediaType } from "./is-cover-media-type.js";

describe("isCoverMediaType", () => {
  it.each(["image/png", "image/jpeg", "image/gif", "image/webp"])("accepts %s", (mediaType) => {
    expect(isCoverMediaType(mediaType)).toBe(true);
  });

  it.each(["image/svg+xml", "image/heic", "application/pdf", "text/html"])(
    "refuses %s",
    (mediaType) => {
      expect(isCoverMediaType(mediaType)).toBe(false);
    },
  );
});
