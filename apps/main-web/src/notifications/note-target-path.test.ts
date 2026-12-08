// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { noteTargetPath } from "./note-target-path.js";

describe("noteTargetPath", () => {
  it("sends a note to the app list until a notes page exists", () => {
    expect(noteTargetPath()).toBe("/apps");
  });
});
