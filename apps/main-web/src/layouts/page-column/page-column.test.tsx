// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageColumn } from "./page-column.js";
import { pageColumnStyle } from "./styles.js";

describe("PageColumn", () => {
  it("renders its children inside one page column", () => {
    render(
      <PageColumn>
        <p>Content</p>
      </PageColumn>,
    );
    expect(screen.getAllByTestId("page-column")).toHaveLength(1);
    expect(screen.getByTestId("page-column")).toContainElement(screen.getByText("Content"));
  });

  it("centers the column at the shared page column width", () => {
    expect(pageColumnStyle.maxWidth).toBe(tokens.size.pageColumn);
    expect(pageColumnStyle.marginInline).toBe("auto");
    expect(pageColumnStyle.padding).toBeUndefined();
  });
});
