// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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
    renderWithI18n(
      <EntityLinkList items={[invoice, dentist, brunch]} variant="full" mode="view" />,
    );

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
    renderWithI18n(<EntityLinkList items={[brunch, dentist]} variant="full" mode="view" />);

    expect(rowTitles(screen.getByRole("list"))).toEqual(["Brunch", "Dentist"]);
  });

  it("shows a folder in the files group", () => {
    renderWithI18n(<EntityLinkList items={[receipts, invoice]} variant="full" mode="view" />);

    const [files] = screen.getAllByRole("list");
    expect(rowTitles(files as HTMLElement)).toEqual(["Receipts", "Invoice.pdf"]);
  });

  it("does not show a group without rows", () => {
    renderWithI18n(<EntityLinkList items={[dentist]} variant="full" mode="view" />);

    expect(screen.getAllByRole("list")).toHaveLength(1);
    expect(screen.queryByText("File")).not.toBeInTheDocument();
  });

  it("renders nothing for an empty list", () => {
    const { container } = renderWithI18n(<EntityLinkList items={[]} variant="full" mode="view" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("shows a menu only on the rows that can be removed", () => {
    renderWithI18n(
      <EntityLinkList
        items={[{ ...dentist, onRemove: vi.fn() }, invoice]}
        variant="full"
        mode="edit"
      />,
    );

    expect(screen.getAllByTestId("entity-link-menu-trigger")).toHaveLength(1);
  });

  it("shows no menu on any row in view mode, even when items carry a remove handler", () => {
    renderWithI18n(
      <EntityLinkList
        items={[
          { ...dentist, onRemove: vi.fn() },
          { ...invoice, onRemove: vi.fn() },
        ]}
        variant="full"
        mode="view"
      />,
    );

    expect(screen.queryByTestId("entity-link-menu-trigger")).not.toBeInTheDocument();
  });

  it("passes the mode to the rows of every group", () => {
    renderWithI18n(
      <EntityLinkList
        items={[
          { ...dentist, onRemove: vi.fn() },
          { ...invoice, onRemove: vi.fn() },
        ]}
        variant="full"
        mode="edit"
      />,
    );

    expect(screen.getAllByTestId("entity-link-menu-trigger")).toHaveLength(2);
  });

  it("passes the variant to every row", () => {
    renderWithI18n(<EntityLinkList items={[dentist, invoice]} variant="compact" mode="view" />);

    const arrows = document.querySelectorAll('[data-icon="arrow_outward"]');
    expect(arrows).toHaveLength(2);
  });

  it("puts a type icon in each group label row, primary for files and secondary for events", () => {
    renderWithI18n(<EntityLinkList items={[dentist, invoice]} variant="full" mode="view" />);

    const [eventIcon] = [...document.querySelectorAll('[data-icon="event"]')] as HTMLElement[];
    const [fileIcon] = [...document.querySelectorAll('[data-icon="description"]')] as HTMLElement[];
    expect(eventIcon?.style.color).toBe("var(--og-color-secondary)");
    expect(fileIcon?.style.color).toBe("var(--og-color-primary)");
  });

  it("shows the group label in uppercase semibold with a count beside it", () => {
    renderWithI18n(<EntityLinkList items={[dentist, brunch]} variant="full" mode="view" />);

    const label = screen.getByText("Events");
    expect(label.style.textTransform).toBe("uppercase");
    expect(label.style.fontWeight).toBe("var(--og-font-weight-semibold)");
    expect(screen.getAllByTestId("entity-link-group-count")[0]).toHaveTextContent("2");
  });

  it("draws each group flat, with no padding, background or shadow", () => {
    renderWithI18n(<EntityLinkList items={[dentist]} variant="full" mode="view" />);

    const group = screen.getByRole("list").parentElement as HTMLElement;
    expect(group.style.padding).toBe("");
    expect(group.style.background).toBe("");
    expect(group.style.boxShadow).toBe("");
    expect(group.style.borderRadius).toBe("");
  });

  it("names each group heading the list of its rows", () => {
    renderWithI18n(<EntityLinkList items={[dentist]} variant="full" mode="view" />);

    const heading = screen.getByText("Event");
    expect(screen.getByRole("list")).toHaveAttribute("aria-labelledby", heading.id);
  });
});
