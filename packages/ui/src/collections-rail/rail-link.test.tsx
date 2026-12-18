// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RailLink } from "./rail-link.js";
import type { RailLinkRenderProps } from "./types.js";

const renderWithAnchor = (selected: boolean) =>
  render(
    <RailLink
      icon="checklist"
      selected={selected}
      count={3}
      testId="rail-todo"
      renderLink={({ style, children, ...rest }: RailLinkRenderProps) => (
        <a href="/notes/todo" style={style} {...rest}>
          {children}
        </a>
      )}
    >
      To do
    </RailLink>,
  );

describe("RailLink", () => {
  it("passes the row content and test id to the app's link element", () => {
    renderWithAnchor(false);

    const link = screen.getByTestId("rail-todo");
    expect(link.tagName).toBe("A");
    expect(link).toHaveTextContent("To do");
    expect(link).toHaveTextContent("3");
    expect(link).not.toHaveAttribute("aria-current");
  });

  it("marks the selected row as the current page", () => {
    renderWithAnchor(true);

    expect(screen.getByTestId("rail-todo")).toHaveAttribute("aria-current", "page");
  });
});
