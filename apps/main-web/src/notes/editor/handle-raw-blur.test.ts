// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { handleRawBlur } from "./handle-raw-blur.js";

describe("handleRawBlur", () => {
  it("remembers the selection before flushing the pending edits", () => {
    const order: string[] = [];
    handleRawBlur(
      () => order.push("remember"),
      () => order.push("flush"),
    );
    expect(order).toEqual(["remember", "flush"]);
  });
});
