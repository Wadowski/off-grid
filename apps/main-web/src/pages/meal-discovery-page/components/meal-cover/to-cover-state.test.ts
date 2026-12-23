// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toCoverState } from "./to-cover-state.js";

describe("toCoverState", () => {
  it("is settled as none only for a meal without a cover", () => {
    expect(toCoverState(null, "loading")).toBe("none");
    expect(toCoverState("file-1", "none")).toBe("loading");
  });

  it("keeps the loaded state of a cover", () => {
    expect(toCoverState("file-1", "unavailable")).toBe("unavailable");
    expect(toCoverState("file-1", "ready")).toBe("ready");
  });
});
