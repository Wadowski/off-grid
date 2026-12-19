// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { SharedItemRow } from "./shared-item-row.js";

describe("SharedItemRow", () => {
  it("shows the title, date, excerpt and access label inside the link", () => {
    renderWithI18n(
      <SharedItemRow
        labels={{ untitled: "test.untitled" }}
        testId="shared-row"
        to="/shared/1"
        renderLink={(to, props) => (
          <a href={to} style={props.style} data-testid={props["data-testid"]}>
            {props.children}
          </a>
        )}
        title="Lasagne"
        excerpt="Layer the sauce"
        dateLabel="Today"
        access={<span>Can edit</span>}
      />,
    );

    const row = screen.getByTestId("shared-row");

    expect(row).toHaveAttribute("href", "/shared/1");
    expect(row).toHaveTextContent("Lasagne");
    expect(row).toHaveTextContent("Today");
    expect(row).toHaveTextContent("Layer the sauce");
    expect(row).toHaveTextContent("Can edit");
  });
});
