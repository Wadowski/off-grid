// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { SHELL_PHONE_CONTENT_HEIGHT } from "../../layouts/app-shell/styles.js";
import { notesFoldersPageStyle } from "./styles.js";

describe("notesFoldersPageStyle", () => {
  it("fills the phone screen so the action bar can rest at the bottom", () => {
    expect(notesFoldersPageStyle.minHeight).toBe(SHELL_PHONE_CONTENT_HEIGHT);
  });

  it("stacks the sections in a column", () => {
    expect(notesFoldersPageStyle.display).toBe("flex");
    expect(notesFoldersPageStyle.flexDirection).toBe("column");
  });
});
