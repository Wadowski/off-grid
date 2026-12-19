// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListRow } from "./mobile-list-row.js";
import type { MobileListRowProps } from "./types.js";

const props = (overrides: Partial<MobileListRowProps> = {}): MobileListRowProps => ({
  labels: { untitled: "test.untitled" },
  testIds: { row: "row-1", date: "date-1" },
  to: "/notes/1",
  title: "Lasagne",
  dateLabel: "Today",
  excerpt: "Layer the sauce",
  tags: ["food"],
  shared: true,
  actions: <button type="button">Actions</button>,
  renderLink: (to, linkProps) => (
    <a href={to} style={linkProps.style} data-testid={linkProps["data-testid"]}>
      {linkProps.children}
    </a>
  ),
  ...overrides,
});

describe("MobileListRow", () => {
  it("shows the title, date, excerpt, tags and shared marker inside the link", () => {
    renderWithI18n(<MobileListRow {...props()} />);

    const row = screen.getByTestId("row-1");

    expect(row).toHaveAttribute("href", "/notes/1");
    expect(row).toHaveTextContent("Lasagne");
    expect(row).toHaveTextContent("Layer the sauce");
    expect(row).toHaveTextContent("#food");
    expect(screen.getByTestId("date-1")).toHaveTextContent("Today");
    expect(row.querySelector('[data-icon="group"]')).not.toBeNull();
  });

  it("keeps the actions beside the link and shows the untitled label for an empty title", () => {
    renderWithI18n(<MobileListRow {...props({ title: "", tags: [], shared: false })} />);

    expect(screen.getByTestId("row-1")).toHaveTextContent("Untitled");
    expect(screen.getByRole("button", { name: "Actions" })).toBeInTheDocument();
    expect(screen.getByTestId("row-1").querySelector('[data-icon="group"]')).toBeNull();
  });

  it("hands the path to renderLink so the app supplies the router", () => {
    const renderLink = vi.fn(() => <span data-testid="custom-link" />);
    renderWithI18n(<MobileListRow {...props({ renderLink })} />);

    expect(renderLink).toHaveBeenCalledWith(
      "/notes/1",
      expect.objectContaining({ "data-testid": "row-1" }),
    );
    expect(screen.getByTestId("custom-link")).toBeInTheDocument();
  });
});
