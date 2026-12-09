// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { userNameChangeOf } from "./user-name-change-of.js";

describe("userNameChangeOf", () => {
  it("maps the payload and the source version", () => {
    expect(
      userNameChangeOf({ payload: { userId: "u1", displayName: "Anna" }, sourceVersion: 4 }),
    ).toEqual({ userId: "u1", displayName: "Anna", sourceVersion: 4 });
  });
});
