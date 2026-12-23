// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PhoneActionBar } from "./phone-action-bar.js";

describe("PhoneActionBar", () => {
  it("holds its actions above the tab bar", () => {
    render(
      <PhoneActionBar>
        <button type="button">Save</button>
      </PhoneActionBar>,
    );

    expect(screen.getByTestId("phone-action-bar")).toContainElement(screen.getByRole("button"));
  });
});
