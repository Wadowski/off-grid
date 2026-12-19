// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListPinnedCard } from "./mobile-list-pinned-card.js";
import type { MobileListPinnedCardProps } from "./types.js";

const props = (overrides: Partial<MobileListPinnedCardProps> = {}): MobileListPinnedCardProps => ({
  labels: { untitled: "test.untitled", shared: "test.shared" },
  testId: "pinned-1",
  to: "/notes/1",
  title: "Lasagne",
  excerpt: "Layer the sauce",
  progress: null,
  dateLabel: "Today",
  shared: true,
  actions: <button type="button">Actions</button>,
  renderLink: (to, linkProps) => (
    <a href={to} style={linkProps.style} data-testid={linkProps["data-testid"]}>
      {linkProps.children}
    </a>
  ),
  ...overrides,
});

describe("MobileListPinnedCard", () => {
  it("shows the pin, title, excerpt, date and the shared label", () => {
    renderWithI18n(<MobileListPinnedCard {...props()} />);

    const card = screen.getByTestId("pinned-1");

    expect(card).toHaveTextContent("Lasagne");
    expect(card).toHaveTextContent("Layer the sauce");
    expect(card).toHaveTextContent("Today");
    expect(card).toHaveTextContent("Shared");
    expect(card.querySelector('[data-icon="push_pin"]')).not.toBeNull();
  });
});
