// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toAsyncResource } from "./to-async-resource.js";

describe("toAsyncResource", () => {
  it("maps a loading status to a loading resource without data", () => {
    expect(toAsyncResource("loading", ["Garden"])).toEqual({ status: "loading" });
  });

  it("maps a failed status to a failed resource without data", () => {
    expect(toAsyncResource("failed", ["Garden"])).toEqual({ status: "failed" });
  });

  it("maps a ready status to a ready resource carrying the data", () => {
    expect(toAsyncResource("ready", ["Garden"])).toEqual({ status: "ready", data: ["Garden"] });
  });
});
