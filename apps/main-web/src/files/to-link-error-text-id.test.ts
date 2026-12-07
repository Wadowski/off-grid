// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it } from "vitest";
import { toLinkErrorTextId } from "./to-link-error-text-id.js";

describe("toLinkErrorTextId", () => {
  it.each([404, 409])("maps a %s answer to the fixed not-found message", (status) => {
    expect(toLinkErrorTextId(new ApiError(status, "CODE", "Dentist is gone"))).toBe(
      "files.links.picker.errors.notFound",
    );
  });

  it.each([400, 401, 422, 500])("maps a %s answer to the generic message", (status) => {
    expect(toLinkErrorTextId(new ApiError(status, "CODE", "refused"))).toBe(
      "files.links.picker.errors.failed",
    );
  });

  it("maps a network failure to the generic message", () => {
    expect(toLinkErrorTextId(new TypeError("Failed to fetch"))).toBe(
      "files.links.picker.errors.failed",
    );
  });
});
