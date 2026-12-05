// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { EntityLinkListSkeleton } from "./entity-link-list-skeleton.js";

describe("EntityLinkListSkeleton", () => {
  it("announces loading and renders one placeholder row per requested row", () => {
    renderWithI18n(<EntityLinkListSkeleton rows={2} variant="full" testId="links-skeleton" />);

    const group = screen.getByTestId("links-skeleton");
    expect(group).toHaveAttribute("aria-busy", "true");
    const card = group.querySelector('[aria-hidden="true"] > div') as HTMLElement;
    expect(card.querySelectorAll(":scope > div > div")).toHaveLength(2);
  });

  it("mirrors the card and row shape of the entity link list", () => {
    const { container } = renderWithI18n(<EntityLinkListSkeleton rows={3} variant="compact" />);

    const card = container.querySelector('[aria-hidden="true"] > div') as HTMLElement;
    expect(card.style.borderRadius).toBe("var(--og-radius-lg)");
    expect(card.style.boxShadow).toBe("var(--og-elevation-1)");
    const rows = card.querySelectorAll(":scope > div > div");
    expect(rows).toHaveLength(3);
    expect((rows[0] as HTMLElement).style.borderRadius).toBe("var(--og-radius-md)");
  });
});
