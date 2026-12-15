// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toExcludedLinkId } from "./to-excluded-link-id.js";

describe("toExcludedLinkId", () => {
  it("excludes the subject id when the target type is the subject type", () => {
    expect(toExcludedLinkId({ type: "file", id: "f1" }, "file")).toBe("f1");
  });

  it("excludes nothing when the target type differs from the subject type", () => {
    expect(toExcludedLinkId({ type: "file", id: "f1" }, "calendar-event")).toBeNull();
  });

  it("excludes nothing when there is no subject yet", () => {
    expect(toExcludedLinkId(null, "calendar-event")).toBeNull();
  });
});
