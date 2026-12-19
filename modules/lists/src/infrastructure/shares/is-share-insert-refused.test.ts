// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isShareInsertRefused } from "./is-share-insert-refused.js";

describe("isShareInsertRefused", () => {
  it("refuses an error that carries SQLSTATE 42501 on its code", () => {
    expect(isShareInsertRefused({ code: "42501" })).toBe(true);
  });

  it("refuses a Prisma error that carries SQLSTATE 42501 on its driver adapter cause", () => {
    expect(
      isShareInsertRefused({
        code: "P2039",
        meta: { driverAdapterError: { cause: { originalCode: "42501" } } },
      }),
    ).toBe(true);
  });

  it("does not refuse other SQLSTATE codes", () => {
    expect(isShareInsertRefused({ code: "23505" })).toBe(false);
    expect(
      isShareInsertRefused({
        code: "P2039",
        meta: { driverAdapterError: { cause: { originalCode: "23503" } } },
      }),
    ).toBe(false);
  });

  it("does not match on the message text", () => {
    expect(isShareInsertRefused(new Error("new row violates row-level security policy"))).toBe(
      false,
    );
  });

  it("refuses nothing that is not an error object", () => {
    expect(isShareInsertRefused(null)).toBe(false);
    expect(isShareInsertRefused("42501")).toBe(false);
  });
});
