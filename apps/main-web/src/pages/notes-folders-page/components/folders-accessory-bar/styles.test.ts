// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { PHONE_TAB_BAR_HEIGHT } from "../../../../constants.js";
import { foldersAccessoryBarStyle } from "./styles.js";

describe("foldersAccessoryBarStyle", () => {
  it("sticks the bar to the bottom of the scroll area", () => {
    expect(foldersAccessoryBarStyle.position).toBe("sticky");
  });

  it("lifts the bar above the phone tab bar and the safe area", () => {
    expect(foldersAccessoryBarStyle.bottom).toContain(PHONE_TAB_BAR_HEIGHT);
    expect(foldersAccessoryBarStyle.bottom).toContain("env(safe-area-inset-bottom)");
  });

  it("pushes the bar to the bottom of the section when the content is short", () => {
    expect(foldersAccessoryBarStyle.marginTop).toBe("auto");
  });
});
