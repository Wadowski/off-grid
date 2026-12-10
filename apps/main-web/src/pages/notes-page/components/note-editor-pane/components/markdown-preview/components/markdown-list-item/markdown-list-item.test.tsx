// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MarkdownTodoContext } from "../../todo-context.js";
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

  it("reports a tick of an enabled task with its index in the note", () => {
    const onToggle = vi.fn();
    render(
      <MarkdownTodoContext.Provider
        value={{ content: "- [x] Milk\n- [ ] Flour", enabled: true, onToggle }}
      >
        <ul>
          <MarkdownListItem sourceLine={2}>
            <input type="checkbox" checked={false} readOnly />
            {" Flour"}
          </MarkdownListItem>
        </ul>
      </MarkdownTodoContext.Provider>,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Flour" }));

    expect(onToggle).toHaveBeenCalledWith(1, true);
  });

  it("disables the checkbox when ticking is not enabled", () => {
    render(
      <MarkdownTodoContext.Provider
        value={{ content: "- [ ] Flour", enabled: false, onToggle: vi.fn() }}
      >
        <ul>
          <MarkdownListItem sourceLine={1}>
            <input type="checkbox" checked={false} readOnly />
            {" Flour"}
          </MarkdownListItem>
        </ul>
      </MarkdownTodoContext.Provider>,
    );

    expect(screen.getByRole("checkbox", { name: "Flour" })).toBeDisabled();
  });
});
