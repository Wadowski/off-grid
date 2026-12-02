// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { parseCssTimeMs } from "./parse-css-time-ms.js";

describe("parseCssTimeMs", () => {
  it("reads seconds and milliseconds as milliseconds", () => {
    expect(parseCssTimeMs("0.2s")).toBe(200);
    expect(parseCssTimeMs(" 75ms ")).toBe(75);
  });

  it("reads an empty or unparsable value as zero", () => {
    expect(parseCssTimeMs("")).toBe(0);
    expect(parseCssTimeMs("auto")).toBe(0);
  });
});
