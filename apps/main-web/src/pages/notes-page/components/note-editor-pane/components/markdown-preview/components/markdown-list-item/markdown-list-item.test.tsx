// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MarkdownListItem } from "./markdown-list-item.js";

describe("MarkdownListItem", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders a plain item as a list item", () => {
    const { container } = render(
      <ul>
        <MarkdownListItem>Milk</MarkdownListItem>
      </ul>,
    );
    expect(container.querySelector("li")).toHaveTextContent("Milk");
    expect(container.querySelector("input")).toBeNull();
  });

  it("renders a task item with a disabled checkbox that reflects its state", () => {
    const { container } = render(
      <ul>
        <MarkdownListItem>
          <input type="checkbox" checked disabled readOnly />
          {" Flour"}
        </MarkdownListItem>
      </ul>,
    );
    const box = screen.getByRole("checkbox", { name: "Flour" });
    expect(box).toBeChecked();
    expect(container.querySelector("li")).not.toBeNull();
  });
});
