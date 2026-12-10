// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findChecklistLineIndexes } from "./find-checklist-line-indexes.js";

describe("findChecklistLineIndexes", () => {
  it("returns the zero-based line of every checklist item outside code", () => {
    const content = "# Title\n- [ ] One\n```\n- [x] Hidden\n```\n  - [X] Two";

    expect(findChecklistLineIndexes(content)).toEqual([1, 5]);
  });

  it("returns no lines for content without checklist items", () => {
    expect(findChecklistLineIndexes("Wooden spoon")).toEqual([]);
  });
});
