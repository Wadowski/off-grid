// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { ListSummaryCard } from "./list-summary-card.js";
import type { ListSummaryCardProps } from "./types.js";

const props = (overrides: Partial<ListSummaryCardProps> = {}): ListSummaryCardProps => ({
  testIds: {
    card: "card",
    title: "card-title",
    time: "card-time",
    progress: "card-progress",
    shared: "card-shared",
  },
  to: "/lists/all/1",
  selected: false,
  icon: "checklist",
  title: "Groceries",
  untitledTextId: "test.untitled",
  meta: <span data-testid="card-meta">Shopping</span>,
  timeLabel: "Today",
  progress: null,
  sharedTextId: null,
  renderLink: (to, linkProps) => (
    <a href={to} aria-current={linkProps["aria-current"]} data-testid={linkProps["data-testid"]}>
      {linkProps.children}
    </a>
  ),
  ...overrides,
});

describe("ListSummaryCard", () => {
  it("shows the title, meta and time and links to the list", () => {
    renderWithI18n(<ListSummaryCard {...props()} />);

    expect(screen.getByTestId("card")).toHaveAttribute("href", "/lists/all/1");
    expect(screen.getByTestId("card-title")).toHaveTextContent("Groceries");
    expect(screen.getByTestId("card-meta")).toHaveTextContent("Shopping");
    expect(screen.getByTestId("card-time")).toHaveTextContent("Today");
    expect(screen.queryByTestId("card-progress")).toBeNull();
    expect(screen.queryByTestId("card-shared")).toBeNull();
  });

  it("shows the given title content in the title place", () => {
    renderWithI18n(
      <ListSummaryCard {...props({ titleContent: <span data-testid="chip">@Ben</span> })} />,
    );

    expect(screen.getByTestId("card-title")).toContainElement(screen.getByTestId("chip"));
    expect(screen.getByTestId("card-title")).not.toHaveTextContent("Groceries");
  });

  it("marks the selected card as current and shows its progress and sharing", () => {
    renderWithI18n(
      <ListSummaryCard
        {...props({
          selected: true,
          progress: { done: 1, total: 4, label: "1 of 4 done" },
          sharedTextId: "test.shared",
        })}
      />,
    );

    expect(screen.getByTestId("card")).toHaveAttribute("aria-current", "true");
    expect(screen.getByTestId("card-progress")).toHaveTextContent("1 of 4 done");
    expect(screen.getByTestId("card-shared")).toHaveTextContent("Shared");
  });
});
