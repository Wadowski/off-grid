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

  it("mirrors the flat group and row shape of the entity link list", () => {
    const { container } = renderWithI18n(<EntityLinkListSkeleton rows={3} variant="compact" />);

    const group = container.querySelector('[aria-hidden="true"] > div') as HTMLElement;
    expect(group.style.padding).toBe("");
    expect(group.style.background).toBe("");
    expect(group.style.boxShadow).toBe("");
    expect(group.style.borderRadius).toBe("");
    const rows = group.querySelectorAll(":scope > div > div");
    expect(rows).toHaveLength(3);
    expect((rows[0] as HTMLElement).style.borderRadius).toBe("var(--og-radius-md)");
  });
});
