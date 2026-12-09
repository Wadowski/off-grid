// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { formatSignalFrame } from "./format-signal-frame.js";

describe("formatSignalFrame", () => {
  it("writes a signal frame with no id line, so it is never replayed", () => {
    expect(formatSignalFrame({ kind: "shared-notes-changed" })).toBe(
      'event: signal\ndata: {"kind":"shared-notes-changed"}\n\n',
    );
  });
});
