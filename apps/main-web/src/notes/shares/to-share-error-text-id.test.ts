// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it } from "vitest";
import { toShareErrorTextId } from "./to-share-error-text-id.js";

const FALLBACK = "notes.share.saveFailed";

describe("toShareErrorTextId", () => {
  it.each([
    [400, "notes.share.targetRefused"],
    [403, "notes.share.forbidden"],
    [404, "notes.share.notFound"],
    [500, FALLBACK],
  ])("maps status %i to %s", (status, expected) => {
    expect(toShareErrorTextId(new ApiError(status, "X", "message"), FALLBACK)).toBe(expected);
  });

  it("uses the fallback for errors that are not API errors", () => {
    expect(toShareErrorTextId(new TypeError("Failed to fetch"), FALLBACK)).toBe(FALLBACK);
  });
});
