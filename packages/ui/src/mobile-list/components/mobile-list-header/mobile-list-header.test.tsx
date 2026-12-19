// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListHeader } from "./mobile-list-header.js";
import type { MobileListHeaderProps } from "./types.js";

const renderHeader = (overrides: Partial<MobileListHeaderProps> = {}) =>
  renderWithI18n(
    <MobileListHeader
      labels={{ back: "test.retry" }}
      testIds={{ header: "list-header", back: "list-back" }}
      backTo="/notes"
      renderLink={(to, props) => (
        <a href={to} style={props.style} data-testid={props["data-testid"]}>
          {props.children}
        </a>
      )}
      title={<span>Folder</span>}
      subtitle={<span>3 notes</span>}
      actions={<button type="button">Toggle</button>}
      {...overrides}
    />,
  );

describe("MobileListHeader", () => {
  it("renders the title, subtitle and actions inside the header", () => {
    renderHeader();

    const header = screen.getByTestId("list-header");

    expect(header).toContainElement(screen.getByText("Folder"));
    expect(header).toContainElement(screen.getByText("3 notes"));
    expect(header).toContainElement(screen.getByRole("button", { name: "Toggle" }));
  });

  it("sends the back link through renderLink to the given path", () => {
    renderHeader();

    expect(screen.getByTestId("list-back")).toHaveAttribute("href", "/notes");
    expect(screen.getByTestId("list-back")).toHaveTextContent("Try again");
  });

  it("uses the link renderer so the app supplies the router", () => {
    const renderLink = vi.fn(() => <span data-testid="custom-back" />);

    renderHeader({ renderLink });

    expect(renderLink).toHaveBeenCalledWith(
      "/notes",
      expect.objectContaining({ "data-testid": "list-back" }),
    );
    expect(screen.getByTestId("custom-back")).toBeInTheDocument();
  });
});
