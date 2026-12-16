// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { SHELL_PHONE_CONTENT_HEIGHT } from "../../../../layouts/app-shell/styles.js";
import { mobileFolderListStyle } from "./styles.js";

describe("mobileFolderListStyle", () => {
  it("fills the phone screen so the action bar can rest at the bottom", () => {
    expect(mobileFolderListStyle.minHeight).toBe(SHELL_PHONE_CONTENT_HEIGHT);
  });

  it("stacks the header, sections and action bar in a column", () => {
    expect(mobileFolderListStyle.display).toBe("flex");
    expect(mobileFolderListStyle.flexDirection).toBe("column");
  });
});
