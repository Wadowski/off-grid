// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListGridCard } from "./mobile-list-grid-card.js";
import type { MobileListGridCardProps } from "./types.js";

const props = (overrides: Partial<MobileListGridCardProps> = {}): MobileListGridCardProps => ({
  labels: { untitled: "test.untitled" },
  testId: "card-1",
  to: "/notes/1",
  title: "",
  excerpt: "Layer the sauce",
  progress: <span>progress</span>,
  dateLabel: "Yesterday",
  shared: true,
  actions: <button type="button">Actions</button>,
  renderLink: (to, linkProps) => (
    <a href={to} style={linkProps.style} data-testid={linkProps["data-testid"]}>
      {linkProps.children}
    </a>
  ),
  ...overrides,
});

describe("MobileListGridCard", () => {
  it("shows the untitled label, excerpt, progress, date and shared marker", () => {
    renderWithI18n(<MobileListGridCard {...props()} />);

    const card = screen.getByTestId("card-1");

    expect(card).toHaveTextContent("Untitled");
    expect(card).toHaveTextContent("Layer the sauce");
    expect(card).toHaveTextContent("progress");
    expect(card).toHaveTextContent("Yesterday");
    expect(card.querySelector('[data-icon="group"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Actions" })).toBeInTheDocument();
  });

  it("marks a pinned card with a pin", () => {
    renderWithI18n(<MobileListGridCard {...props({ pinned: true })} />);

    expect(screen.getByTestId("card-1").querySelector('[data-icon="push_pin"]')).not.toBeNull();
  });
});
