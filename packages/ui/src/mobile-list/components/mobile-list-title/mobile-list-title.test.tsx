// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListTitle } from "./mobile-list-title.js";

describe("MobileListTitle", () => {
  it("shows the title when it has text", () => {
    renderWithI18n(<MobileListTitle title="Lasagne" untitledTextId="test.untitled" />);

    expect(screen.getByText("Lasagne")).toBeInTheDocument();
  });

  it("shows the untitled label when the title is empty", () => {
    renderWithI18n(<MobileListTitle title="" untitledTextId="test.untitled" />);

    expect(screen.getByText("Untitled")).toBeInTheDocument();
  });
});
