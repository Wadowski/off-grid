// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { ListCard } from "./list-card.js";
import type { ListCardProps } from "./types.js";

const props = (overrides: Partial<ListCardProps> = {}): ListCardProps => ({
  labels: {
    fallbackLabel: "test.fallbackLabel",
    untitled: "test.untitled",
    progress: "test.progress",
    shared: "test.shared",
  },
  testIds: {
    card: "list-card",
    label: "list-card-label",
    time: "list-card-time",
    title: "list-card-title",
    excerpt: "list-card-excerpt",
    progress: "list-card-progress",
    tags: "list-card-tags",
    shared: "list-card-shared",
  },
  to: "/items/1",
  selected: false,
  label: "Kitchen",
  timeLabel: "Today",
  title: "Lasagne",
  untitled: false,
  excerpt: "Layer the pasta",
  pinned: false,
  progress: null,
  tags: [],
  shared: false,
  actions: <button type="button">Actions</button>,
  renderLink: (to, linkProps) => (
    <a
      href={to}
      style={linkProps.style}
      aria-current={linkProps["aria-current"]}
      data-testid={linkProps["data-testid"]}
    >
      {linkProps.children}
    </a>
  ),
  ...overrides,
});

describe("ListCard", () => {
  it("shows the label, time, title and excerpt and links to the item", () => {
    renderWithI18n(
      <ul>
        <ListCard {...props()} />
      </ul>,
    );

    expect(screen.getByTestId("list-card")).toHaveAttribute("href", "/items/1");
    expect(screen.getByTestId("list-card-label")).toHaveTextContent("Kitchen");
    expect(screen.getByTestId("list-card-time")).toHaveTextContent("Today");
    expect(screen.getByTestId("list-card-title")).toHaveTextContent("Lasagne");
    expect(screen.getByTestId("list-card-excerpt")).toHaveTextContent("Layer the pasta");
  });

  it("uses the fallback label and an untitled title when the item has neither", () => {
    renderWithI18n(
      <ul>
        <ListCard {...props({ label: null, untitled: true })} />
      </ul>,
    );

    expect(screen.getByTestId("list-card-label")).toHaveTextContent("Personal");
    expect(screen.getByTestId("list-card-title")).toHaveTextContent("Untitled");
  });

  it("marks the selected card as current and shows the progress bar", () => {
    renderWithI18n(
      <ul>
        {
          <ListCard
            {...props({
              selected: true,
              pinned: true,
              progress: { done: 1, total: 4, label: "1 of 4 done" },
              tags: ["dinner"],
              shared: true,
            })}
          />
        }
      </ul>,
    );

    expect(screen.getByTestId("list-card")).toHaveAttribute("aria-current", "true");
    expect(screen.getByTestId("list-card-progress")).toHaveTextContent("1 of 4 done");
    expect(document.querySelector('[data-icon="push_pin"]')).not.toBeNull();
    expect(screen.getByTestId("list-card-tags")).toHaveTextContent("#dinner");
    expect(screen.getByTestId("list-card-shared")).toHaveTextContent("Shared");
  });

  it("renders the actions beside the link", () => {
    renderWithI18n(
      <ul>
        <ListCard {...props()} />
      </ul>,
    );

    expect(screen.getByRole("button", { name: "Actions" })).toBeInTheDocument();
  });

  it("shows the badges before the tags", () => {
    renderWithI18n(
      <ListCard {...props({ badges: <span data-testid="card-badge">Shopping</span> })} />,
    );

    expect(screen.getByTestId("card-badge")).toHaveTextContent("Shopping");
  });
});
