// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { EntityLinkList } from "./entity-link-list.js";
import type { EntityLinkItem } from "./types.js";

const dentist: EntityLinkItem = { id: "1", entityType: "calendar-event", title: "Dentist" };
const brunch: EntityLinkItem = { id: "2", entityType: "calendar-event", title: "Brunch" };
const invoice: EntityLinkItem = { id: "3", entityType: "file", title: "Invoice.pdf" };
const receipts: EntityLinkItem = { id: "4", entityType: "file", isFolder: true, title: "Receipts" };

const rowTitles = (list: HTMLElement) =>
  within(list)
    .getAllByTestId("entity-link-title")
    .map((title) => title.textContent);

describe("EntityLinkList", () => {
  it("groups rows by entity type, events first, and shows a count per group", () => {
    renderWithI18n(<EntityLinkList items={[invoice, dentist, brunch]} variant="full" />);

    const groups = screen.getAllByRole("list");
    expect(groups).toHaveLength(2);
    expect(rowTitles(groups[0] as HTMLElement)).toEqual(["Dentist", "Brunch"]);
    expect(rowTitles(groups[1] as HTMLElement)).toEqual(["Invoice.pdf"]);
    expect(screen.getByText("Events")).toBeInTheDocument();
    expect(screen.getByText("File")).toBeInTheDocument();
    expect(
      screen.getAllByTestId("entity-link-group-count").map((count) => count.textContent),
    ).toEqual(["2", "1"]);
  });

  it("keeps the API order inside a group", () => {
    renderWithI18n(<EntityLinkList items={[brunch, dentist]} variant="full" />);

    expect(rowTitles(screen.getByRole("list"))).toEqual(["Brunch", "Dentist"]);
  });

  it("shows a folder in the files group", () => {
    renderWithI18n(<EntityLinkList items={[receipts, invoice]} variant="full" />);

    const [files] = screen.getAllByRole("list");
    expect(rowTitles(files as HTMLElement)).toEqual(["Receipts", "Invoice.pdf"]);
  });

  it("does not show a group without rows", () => {
    renderWithI18n(<EntityLinkList items={[dentist]} variant="full" />);

    expect(screen.getAllByRole("list")).toHaveLength(1);
    expect(screen.queryByText("Files")).not.toBeInTheDocument();
    expect(screen.queryByText("File")).not.toBeInTheDocument();
  });

  it("renders nothing for an empty list", () => {
    const { container } = renderWithI18n(<EntityLinkList items={[]} variant="full" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("passes the variant to every row", () => {
    renderWithI18n(<EntityLinkList items={[dentist, invoice]} variant="compact" />);

    const arrows = document.querySelectorAll('[data-icon="chevron_right"]');
    expect(arrows).toHaveLength(2);
  });

  it("names each group heading the list of its rows", () => {
    renderWithI18n(<EntityLinkList items={[dentist]} variant="full" />);

    const heading = screen.getByText("Event");
    expect(screen.getByRole("list")).toHaveAttribute("aria-labelledby", heading.id);
  });
});
