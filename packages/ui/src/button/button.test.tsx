// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import i18next from "i18next";
import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button.js";

const i18n = i18next.createInstance();
await i18n.init({
  lng: "en",
  resources: {
    en: {
      translation: {
        "sort.descending": "Sort descending",
        "button.saving": "Saving…",
        "button.saved": "Saved",
      },
    },
  },
});

const renderWithI18n = (element: ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{element}</I18nextProvider>);

describe("Button", () => {
  it("renders a button of type button by default", () => {
    render(<Button>Save</Button>);

    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "button");
  });

  it("dims a disabled button so it does not look enabled", () => {
    render(<Button disabled>Save</Button>);

    expect(screen.getByRole("button")).toHaveAttribute("style", expect.stringContaining("opacity"));
  });

  it("calls its click handler", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("uses the primary and secondary colour tokens for each variant", () => {
    const { rerender } = render(<Button>Save</Button>);
    expect(screen.getByRole("button")).toHaveAttribute(
      "style",
      expect.stringContaining("var(--og-color-accent)"),
    );

    rerender(<Button variant="secondary">Save</Button>);
    expect(screen.getByRole("button")).toHaveAttribute(
      "style",
      expect.stringContaining("var(--og-color-surface)"),
    );
  });

  it("keeps the focus ring class so the shared focus style applies", () => {
    render(<Button>Save</Button>);

    expect(screen.getByRole("button")).toHaveClass("og-focusable");
  });

  it("gives an icon-sized button a 44px touch target", () => {
    render(
      <Button variant="ghost" size="icon" aria-label="Upload">
        <span>icon</span>
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Upload" })).toHaveAttribute(
      "style",
      expect.stringContaining("min-height: 2.75rem"),
    );
  });

  it("renders the element it is given as, with the button styling and no button type", () => {
    const RouteLink = ({ to, ...rest }: { readonly to: string; readonly children: string }) => (
      <a href={to} {...rest} />
    );
    render(
      <Button as={RouteLink} to="/files" variant="ghost">
        Open files
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Open files" });
    expect(link).toHaveAttribute("href", "/files");
    expect(link).not.toHaveAttribute("type");
    expect(link).toHaveClass("og-focusable");
    expect(link).toHaveAttribute("style", expect.stringContaining("text-decoration: none"));
  });

  it("can align its content to the start instead of the centre", () => {
    render(<Button align="start">Space</Button>);

    expect(screen.getByRole("button")).toHaveAttribute(
      "style",
      expect.stringContaining("flex-start"),
    );
  });

  it("names itself from the translation id given as its aria label", () => {
    renderWithI18n(
      <Button size="icon" variant="ghost" ariaLabelTextId="sort.descending">
        <span>icon</span>
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Sort descending" })).toBeInTheDocument();
  });

  it("shows a spinner, marks itself busy and ignores clicks while loading", () => {
    const onClick = vi.fn();
    render(
      <Button state="loading" onClick={onClick}>
        Save
      </Button>,
    );

    expect(screen.getByTestId("button-spinner")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Save/ })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: /Save/ })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: /Save/ }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("keeps the label in the DOM while loading so the button keeps its size", () => {
    render(<Button state="loading">Save</Button>);

    expect(screen.getByText("Save")).toBeInTheDocument();
  });

  it("shows a check mark while saved and no spinner", () => {
    renderWithI18n(<Button state="saved">Save</Button>);

    expect(screen.getByTestId("button-saved-mark")).toBeInTheDocument();
    expect(screen.queryByTestId("button-spinner")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Saved/ })).not.toHaveAttribute("aria-busy");
  });

  it("keeps an empty status region mounted while idle so it exists before the state changes", () => {
    render(<Button>Save</Button>);

    expect(screen.getByTestId("button-live-status")).toBeEmptyDOMElement();
  });

  it("announces the saving state through the status region while loading", () => {
    renderWithI18n(<Button state="loading">Save</Button>);

    expect(screen.getByTestId("button-live-status")).toHaveTextContent("Saving…");
  });

  it("draws the dashed, selected and small icon forms", () => {
    const { rerender } = render(<Button variant="dashed">Add</Button>);
    expect(screen.getByRole("button").style.borderStyle).toBe("dashed");

    rerender(<Button variant="selected">Add</Button>);
    expect(screen.getByRole("button").style.background).toBe("var(--og-color-accent-soft)");

    rerender(<Button size="icon-small">Add</Button>);
    expect(screen.getByRole("button").style.minWidth).toBe("1.75rem");
  });
});
