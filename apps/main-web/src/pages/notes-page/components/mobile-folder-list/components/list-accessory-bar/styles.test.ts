// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { PHONE_TAB_BAR_HEIGHT } from "../../../../../../constants.js";
import { listAccessoryBarStyle } from "./styles.js";

describe("listAccessoryBarStyle", () => {
  it("sticks the bar to the bottom of the scroll area", () => {
    expect(listAccessoryBarStyle.position).toBe("sticky");
  });

  it("sits the bar on top of the phone tab bar and the safe area", () => {
    expect(listAccessoryBarStyle.bottom).toBe(
      `calc(${PHONE_TAB_BAR_HEIGHT} + env(safe-area-inset-bottom))`,
    );
  });

  it("pushes the bar to the bottom of the section when the content is short", () => {
    expect(listAccessoryBarStyle.marginTop).toBe("auto");
  });
});
