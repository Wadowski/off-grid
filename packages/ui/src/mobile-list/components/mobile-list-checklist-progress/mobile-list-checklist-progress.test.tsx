// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListChecklistProgress } from "./mobile-list-checklist-progress.js";

describe("MobileListChecklistProgress", () => {
  it("shows the done count and the percentage", () => {
    renderWithI18n(
      <MobileListChecklistProgress
        labelTextId="test.progress"
        progressLabel="1 of 4 done"
        testId="progress"
        progress={{ done: 1, total: 4, percent: 25 }}
      />,
    );

    expect(screen.getByTestId("progress")).toHaveTextContent("1 of 4 done");
    expect(screen.getByTestId("progress")).toHaveTextContent("25%");
  });
});
