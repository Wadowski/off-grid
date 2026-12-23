// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { EntityLinkRow } from "./entity-link-row.js";

describe("EntityLinkRow", () => {
  it("shows the title", () => {
    renderWithI18n(
      <EntityLinkRow entityType="calendar-event" title="Dentist" variant="full" mode="view" />,
    );

    expect(screen.getByTestId("entity-link-title")).toHaveTextContent("Dentist");
  });

  it("shows a subtitle only when one is passed", () => {
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        title="Invoice.pdf"
        subtitle="2 MB"
        variant="full"
        mode="view"
      />,
    );

    expect(screen.getByTestId("entity-link-subtitle")).toHaveTextContent("2 MB");
  });

  it("renders no subtitle element without a subtitle", () => {
    renderWithI18n(
      <EntityLinkRow entityType="file" title="Invoice.pdf" variant="full" mode="view" />,
    );

    expect(screen.queryByTestId("entity-link-subtitle")).not.toBeInTheDocument();
  });

  it("marks the tone of each entity type", () => {
    const { rerender } = renderWithI18n(
      <EntityLinkRow entityType="calendar-event" title="Dentist" variant="full" mode="view" />,
    );
    expect(screen.getByTestId("entity-link-row")).toHaveAttribute("data-tone", "event");

    rerender(
      <EntityLinkRow entityType="file" isFolder title="Receipts" variant="full" mode="view" />,
    );
    expect(screen.getByTestId("entity-link-row")).toHaveAttribute("data-tone", "folder");

    rerender(<EntityLinkRow entityType="file" title="Invoice.pdf" variant="full" mode="view" />);
    expect(screen.getByTestId("entity-link-row")).toHaveAttribute("data-tone", "file");

    rerender(<EntityLinkRow entityType="note" title="Packing list" variant="full" mode="view" />);
    expect(screen.getByTestId("entity-link-row")).toHaveAttribute("data-tone", "note");
  });

  it("draws a list row with the checklist icon and names it a list", () => {
    renderWithI18n(
      <EntityLinkRow
        entityType="list"
        title="Groceries"
        variant="full"
        mode="view"
        onActivate={vi.fn()}
      />,
    );

    const row = screen.getByTestId("entity-link-row");
    expect(row).toHaveAttribute("data-tone", "list");
    expect(row.querySelector('[data-icon="checklist"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Groceries, List" })).toBeInTheDocument();
  });

  it("ends every row with an arrow_outward icon in a muted trailing slot, on both variants", () => {
    const { container, rerender } = renderWithI18n(
      <EntityLinkRow entityType="file" title="Invoice.pdf" variant="full" mode="view" />,
    );
    expect(container.querySelector('[data-icon="arrow_outward"]')).not.toBeNull();

    rerender(<EntityLinkRow entityType="file" title="Invoice.pdf" variant="compact" mode="view" />);
    expect(container.querySelector('[data-icon="arrow_outward"]')).not.toBeNull();
    expect(container.querySelector('[data-icon="chevron_right"]')).toBeNull();
  });

  it("puts the type icon in a rounded tile tinted by the group colour", () => {
    const { rerender } = renderWithI18n(
      <EntityLinkRow entityType="calendar-event" title="Dentist" variant="full" mode="view" />,
    );
    const eventTile = screen.getByTestId("entity-link-tile").firstElementChild as HTMLElement;
    expect(eventTile.style.background).toContain("var(--og-color-secondary)");
    expect(eventTile.style.borderRadius).toBe("var(--og-radius-md)");
    expect(
      screen.getByTestId("entity-link-row").querySelector('[data-icon="event"]'),
    ).not.toBeNull();

    rerender(<EntityLinkRow entityType="file" title="Invoice.pdf" variant="full" mode="view" />);
    const fileTile = screen.getByTestId("entity-link-tile").firstElementChild as HTMLElement;
    expect(fileTile.style.background).toContain("var(--og-color-primary)");
    expect(
      screen.getByTestId("entity-link-row").querySelector('[data-icon="description"]'),
    ).not.toBeNull();
  });

  it("marks the title and row with classes that drive the hover colour and opacity", () => {
    renderWithI18n(
      <EntityLinkRow entityType="file" title="Invoice.pdf" variant="full" mode="view" />,
    );

    const row = screen.getByTestId("entity-link-row");
    expect(row).toHaveClass("og-entity-link-row");
    expect(screen.getByTestId("entity-link-title")).toHaveClass("og-entity-link-title");
    expect(row.querySelector(".og-entity-link-arrow")).not.toBeNull();
    expect(row.style.getPropertyValue("--og-entity-link-tone")).toBe("var(--og-color-primary)");
  });

  it("keeps a long title on one line and readable in full through its title attribute", () => {
    const title = "a-very-long-linked-title-".repeat(8);
    renderWithI18n(
      <EntityLinkRow entityType="calendar-event" title={title} variant="full" mode="view" />,
    );

    const label = screen.getByTestId("entity-link-title");
    expect(label).toHaveAttribute("title", title);
    expect(label.style.textOverflow).toBe("ellipsis");
    expect(label.style.whiteSpace).toBe("nowrap");
  });

  it.each([
    ["full", "1.75rem"],
    ["compact", "1.5rem"],
  ] as const)("sets the %s variant tile size and padding from constants", (variant, tileSize) => {
    renderWithI18n(<EntityLinkRow entityType="file" title="Invoice.pdf" variant={variant} />);

    const row = screen.getByTestId("entity-link-row");
    expect(row.style.padding).toContain("var(--og-space-");
    const tile = within(row).getByTestId("entity-link-tile").firstElementChild as HTMLElement;
    expect(tile.style.width).toBe(tileSize);
  });

  it("is a button named by its title and type when it can be activated", () => {
    renderWithI18n(
      <EntityLinkRow
        entityType="calendar-event"
        title="Dentist"
        variant="full"
        mode="view"
        onActivate={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Dentist, Event" })).toHaveAttribute("tabindex", "0");
  });

  it("names a folder by the folder type", () => {
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        isFolder
        title="Receipts"
        variant="full"
        mode="view"
        onActivate={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Receipts, Folder" })).toBeInTheDocument();
  });

  it("activates on click, Enter and Space", () => {
    const onActivate = vi.fn();
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        title="Invoice.pdf"
        variant="full"
        mode="view"
        onActivate={onActivate}
      />,
    );
    const button = screen.getByRole("button");

    fireEvent.click(button);
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: " " });

    expect(onActivate).toHaveBeenCalledTimes(3);
  });

  it("ignores other keys", () => {
    const onActivate = vi.fn();
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        title="Invoice.pdf"
        variant="full"
        mode="view"
        onActivate={onActivate}
      />,
    );

    fireEvent.keyDown(screen.getByRole("button"), { key: "a" });

    expect(onActivate).not.toHaveBeenCalled();
  });

  it("is not a button and not focusable without an activate handler", () => {
    renderWithI18n(
      <EntityLinkRow entityType="file" title="Invoice.pdf" variant="full" mode="view" />,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByTestId("entity-link-row")).not.toHaveAttribute("tabindex");
  });

  it("shows no menu without a remove handler", () => {
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        title="Invoice.pdf"
        variant="full"
        mode="view"
        onActivate={vi.fn()}
      />,
    );

    expect(screen.queryByTestId("entity-link-menu-trigger")).not.toBeInTheDocument();
  });

  it("hides the menu in view mode even when a remove handler is passed", () => {
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        title="Invoice.pdf"
        variant="full"
        mode="view"
        onActivate={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.queryByTestId("entity-link-menu-trigger")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Invoice.pdf, File" })).toBeInTheDocument();
  });

  it("shows no menu in edit mode without a remove handler", () => {
    renderWithI18n(
      <EntityLinkRow entityType="file" title="Invoice.pdf" variant="full" mode="edit" />,
    );

    expect(screen.queryByTestId("entity-link-menu-trigger")).not.toBeInTheDocument();
  });

  it("shows a menu trigger named by the title when a remove handler is passed", () => {
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        title="Invoice.pdf"
        variant="full"
        mode="edit"
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Link actions for Invoice.pdf" })).toHaveAttribute(
      "data-testid",
      "entity-link-menu-trigger",
    );
  });

  it("calls onRemove from the Remove link item and not onActivate", () => {
    const onRemove = vi.fn();
    const onActivate = vi.fn();
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        title="Invoice.pdf"
        variant="full"
        mode="edit"
        onActivate={onActivate}
        onRemove={onRemove}
      />,
    );

    fireEvent.click(screen.getByTestId("entity-link-menu-trigger"));
    fireEvent.click(screen.getByTestId("entity-link-remove-action"));

    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onActivate).not.toHaveBeenCalled();
  });

  it("keeps the menu trigger outside the activatable region", () => {
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        title="Invoice.pdf"
        variant="full"
        mode="edit"
        onActivate={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    const activator = screen.getByRole("button", { name: "Invoice.pdf, File" });
    expect(activator).not.toContainElement(screen.getByTestId("entity-link-menu-trigger"));
  });

  it("marks the remove item as a danger action", () => {
    renderWithI18n(
      <EntityLinkRow
        entityType="file"
        title="Invoice.pdf"
        variant="full"
        mode="edit"
        onRemove={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByTestId("entity-link-menu-trigger"));

    expect(screen.getByTestId("entity-link-remove-action")).toHaveTextContent("Remove link");
  });

  it("uses only design tokens for colour", () => {
    renderWithI18n(
      <EntityLinkRow entityType="calendar-event" title="Dentist" variant="full" mode="view" />,
    );

    const style = screen.getByTestId("entity-link-row").getAttribute("style") ?? "";
    expect(style).not.toMatch(/#[0-9a-f]{3,8}/i);
    expect(style).toContain("var(--og-color-fg)");
    expect(style).not.toMatch(/color-mix/);
  });
});
