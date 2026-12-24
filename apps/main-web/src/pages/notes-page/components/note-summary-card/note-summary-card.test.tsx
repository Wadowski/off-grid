// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { NoteSummaryCard } from "./note-summary-card.js";
import type { NoteSummaryCardProps } from "./types.js";

const props = (overrides: Partial<NoteSummaryCardProps> = {}): NoteSummaryCardProps => ({
  testIds: {
    card: "card",
    label: "card-label",
    time: "card-time",
    title: "card-title",
    excerpt: "card-excerpt",
    progress: "card-progress",
    tags: "card-tags",
    shared: "card-shared",
  },
  to: "/notes/personal/all/note-1",
  selected: false,
  label: "Recipes",
  timeLabel: "Yesterday",
  title: "Lasagne",
  untitled: false,
  excerpt: "Layer the pasta",
  pinned: false,
  progress: null,
  tags: [],
  shared: false,
  actions: <button type="button">Actions</button>,
  ...overrides,
});

const renderCard = (overrides: Partial<NoteSummaryCardProps> = {}) =>
  render(
    <MemoryRouter>
      <ul>
        <NoteSummaryCard {...props(overrides)} />
      </ul>
    </MemoryRouter>,
  );

describe("NoteSummaryCard", () => {
  it("shows the title, excerpt, folder and time and links to the note", () => {
    renderCard();

    expect(screen.getByTestId("card")).toHaveAttribute("href", "/notes/personal/all/note-1");
    expect(screen.getByTestId("card-title")).toHaveTextContent("Lasagne");
    expect(screen.getByTestId("card-excerpt")).toHaveTextContent("Layer the pasta");
    expect(screen.getByTestId("card-label")).toHaveTextContent("Recipes");
    expect(screen.getByTestId("card-time")).toHaveTextContent("Yesterday");
  });

  it("marks the selected card and shows its progress, tags and shared state", () => {
    renderCard({
      selected: true,
      pinned: true,
      progress: { done: 1, total: 4 },
      tags: ["dinner"],
      shared: true,
    });

    expect(screen.getByTestId("card")).toHaveAttribute("aria-current", "true");
    expect(screen.getByTestId("card-progress")).toHaveTextContent("1");
    expect(screen.getByTestId("card-tags")).toHaveTextContent("#dinner");
    expect(screen.getByTestId("card-shared")).toHaveTextContent("Shared");
  });

  it("falls back to the personal label and the untitled title", () => {
    renderCard({ label: null, untitled: true });

    expect(screen.getByTestId("card-label")).toHaveTextContent("Personal");
    expect(screen.getByTestId("card-title")).toHaveTextContent("Untitled");
  });
});
