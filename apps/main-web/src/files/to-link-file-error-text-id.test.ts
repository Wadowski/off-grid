// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it } from "vitest";
import { toLinkFileErrorTextId } from "./to-link-file-error-text-id.js";

describe("toLinkFileErrorTextId", () => {
  it.each([404, 409])("maps status %i to the not-found text", (status) => {
    expect(toLinkFileErrorTextId(new ApiError(status, "", "refused"))).toBe(
      "calendar.eventDetails.links.filePicker.errors.notFound",
    );
  });

  it("maps other API errors to the generic text", () => {
    expect(toLinkFileErrorTextId(new ApiError(500, "", "refused"))).toBe(
      "calendar.eventDetails.links.filePicker.errors.failed",
    );
  });

  it("maps a network failure to the generic text", () => {
    expect(toLinkFileErrorTextId(new TypeError("Failed to fetch"))).toBe(
      "calendar.eventDetails.links.filePicker.errors.failed",
    );
  });
});
