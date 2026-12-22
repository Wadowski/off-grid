// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { MobileDetailTopBar } from "./mobile-detail-top-bar.js";

describe("MobileDetailTopBar", () => {
  it("shows the back link to the list view and the title", () => {
    render(
      <MemoryRouter>
        <MobileDetailTopBar title={<span>Groceries</span>} backTo="/lists/shopping" />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("lists-mobile-header")).toHaveTextContent("Groceries");
    expect(screen.getByTestId("lists-mobile-back")).toHaveAttribute("href", "/lists/shopping");
  });
});
