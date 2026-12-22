// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CollectionCards } from "./collection-cards.js";
import { collectionCardsStyle } from "./styles.js";
import type { MobileCollectionCard } from "./types.js";

const CARDS: readonly MobileCollectionCard[] = [
  { key: "all", to: "/notes/all", icon: "description", count: 3, label: "All", testId: "card-all" },
];

const renderCards = () =>
  render(
    <CollectionCards
      cards={CARDS}
      renderLink={(to, props) => (
        <a href={to} style={props.style} data-testid={props["data-testid"]}>
          {props.children}
        </a>
      )}
    />,
  );

describe("CollectionCards", () => {
  it("renders one link per card with its count and label", () => {
    renderCards();

    const card = screen.getByTestId("card-all");
    expect(card.getAttribute("href")).toBe("/notes/all");
    expect(card.textContent).toContain("3");
    expect(card.textContent).toContain("All");
  });
});

describe("collectionCardsStyle", () => {
  it("flows the cards into as many columns as fit, each at least 10rem wide", () => {
    expect(collectionCardsStyle.gridTemplateColumns).toBe("repeat(auto-fit, minmax(10rem, 1fr))");
  });
});
