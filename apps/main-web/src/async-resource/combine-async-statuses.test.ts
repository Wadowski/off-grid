// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { combineAsyncStatuses } from "./combine-async-statuses.js";

describe("combineAsyncStatuses", () => {
  it("is ready only when every status is ready", () => {
    expect(combineAsyncStatuses("ready", "ready")).toBe("ready");
  });

  it("is loading while any status is loading and none has failed", () => {
    expect(combineAsyncStatuses("ready", "loading")).toBe("loading");
  });

  it("is failed as soon as any status has failed", () => {
    expect(combineAsyncStatuses("loading", "failed")).toBe("failed");
    expect(combineAsyncStatuses("failed", "ready")).toBe("failed");
  });
});
