// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { accessRefusalOf } from "./access-refusal-of.js";

describe("accessRefusalOf", () => {
  it("answers not-found to a person with no access", () => {
    expect(accessRefusalOf(null, "view")).toEqual({ outcome: "not-found" });
  });

  it.each([
    ["view", "edit"],
    ["view", "manage"],
    ["edit", "manage"],
  ] as const)("forbids %s where %s is needed", (level, required) => {
    expect(accessRefusalOf(level, required)).toEqual({ outcome: "forbidden" });
  });

  it.each([
    ["edit", "edit"],
    ["manage", "edit"],
    ["manage", "manage"],
  ] as const)("allows %s where %s is needed", (level, required) => {
    expect(accessRefusalOf(level, required)).toBeNull();
  });
});
