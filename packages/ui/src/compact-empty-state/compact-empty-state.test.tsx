// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { CompactEmptyState } from "./compact-empty-state.js";

describe("CompactEmptyState", () => {
  it("announces its one line as a status", () => {
    renderWithI18n(<CompactEmptyState testId="empty" titleTextId="test.emptyTitle" />);

    expect(screen.getByRole("status")).toBe(screen.getByTestId("empty"));
    expect(screen.getByTestId("empty")).toHaveTextContent("Nothing here");
  });
});
