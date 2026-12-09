// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { shortcutLabelFor } from "./shortcut-label-for.js";

describe("shortcutLabelFor", () => {
  it("names the Command key on Apple platforms", () => {
    expect(shortcutLabelFor("MacIntel")).toBe("⌘K");
    expect(shortcutLabelFor("iPhone")).toBe("⌘K");
  });

  it("names the Control key on every other platform", () => {
    expect(shortcutLabelFor("Linux x86_64")).toBe("Ctrl K");
    expect(shortcutLabelFor("Win32")).toBe("Ctrl K");
  });
});
