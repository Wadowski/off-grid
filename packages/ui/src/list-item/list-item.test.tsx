// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ListItem } from "./list-item.js";
import { findListRowOf } from "./find-list-row-of.js";

const renderItem = (overrides: Partial<Parameters<typeof ListItem>[0]> = {}) =>
  render(
    <ul>
      <ListItem
        isEntering={false}
        isExiting={false}
        onEntered={vi.fn()}
        onExited={vi.fn()}
        {...overrides}
      >
        <span>Holiday plan</span>
      </ListItem>
    </ul>,
  );

const itemElement = (): HTMLElement =>
  screen.getByText("Holiday plan").closest("li") as HTMLElement;

describe("ListItem", () => {
  it("renders a present item that is neither inert nor hidden", () => {
    renderItem();

    expect(itemElement().dataset.state).toBe("present");
    expect(itemElement().hasAttribute("inert")).toBe(false);
    expect(itemElement().hasAttribute("aria-hidden")).toBe(false);
  });

  it("marks a newly added item as entering until its animation ends", () => {
    const onEntered = vi.fn();
    renderItem({ isEntering: true, onEntered });

    expect(itemElement().dataset.state).toBe("entering");

    fireEvent.animationEnd(itemElement());

    expect(onEntered).toHaveBeenCalledTimes(1);
  });

  it("ignores animation ends that come from a child element", () => {
    const onEntered = vi.fn();
    renderItem({ isEntering: true, onEntered });

    fireEvent.animationEnd(screen.getByText("Holiday plan"));

    expect(onEntered).not.toHaveBeenCalled();
  });

  it("keeps a leaving item in the DOM as an inert, hidden ghost", () => {
    renderItem({ isExiting: true });

    expect(itemElement().dataset.state).toBe("leaving");
    expect(itemElement().hasAttribute("inert")).toBe(true);
    expect(itemElement().getAttribute("aria-hidden")).toBe("true");
  });

  it("reports the exit once, after the exit has played", () => {
    const onExited = vi.fn();
    renderItem({ isExiting: true, onExited });

    expect(onExited).toHaveBeenCalledTimes(1);
  });

  it("moves focus to the next item when the focused item starts to leave", () => {
    const Harness = ({ exitingId }: { exitingId: string | null }) => (
      <ul>
        {["first", "second", "third"].map((name) => (
          <ListItem
            key={name}
            isEntering={false}
            isExiting={exitingId === name}
            onEntered={vi.fn()}
            onExited={vi.fn()}
          >
            <button type="button">{name}</button>
          </ListItem>
        ))}
      </ul>
    );
    const { rerender } = render(<Harness exitingId={null} />);
    screen.getByRole("button", { name: "second" }).focus();

    rerender(<Harness exitingId="second" />);

    expect(document.activeElement?.textContent).toBe("third");
  });

  it("moves focus to the next item when focus is lost after the focused item left (dialog return)", async () => {
    const Harness = ({ exitingId }: { exitingId: string | null }) => (
      <>
        <input aria-label="dialog field" />
        <ul>
          {["first", "second", "third"].map((name) => (
            <ListItem
              key={name}
              isEntering={false}
              isExiting={exitingId === name}
              onEntered={vi.fn()}
              onExited={vi.fn()}
            >
              <button type="button">{name}</button>
            </ListItem>
          ))}
        </ul>
      </>
    );
    const { rerender } = render(<Harness exitingId={null} />);
    screen.getByRole("button", { name: "second" }).focus();
    screen.getByRole("textbox", { name: "dialog field" }).focus();

    rerender(<Harness exitingId="second" />);
    screen.getByRole("textbox", { name: "dialog field" }).blur();

    await waitFor(() => expect(document.activeElement?.textContent).toBe("third"));
  });

  it("moves focus to the previous item when the last item is focused and leaves", () => {
    const Harness = ({ exitingId }: { exitingId: string | null }) => (
      <ul>
        {["first", "second"].map((name) => (
          <ListItem
            key={name}
            isEntering={false}
            isExiting={exitingId === name}
            onEntered={vi.fn()}
            onExited={vi.fn()}
          >
            <button type="button">{name}</button>
          </ListItem>
        ))}
      </ul>
    );
    const { rerender } = render(<Harness exitingId={null} />);
    screen.getByRole("button", { name: "second" }).focus();

    rerender(<Harness exitingId="second" />);

    expect(document.activeElement?.textContent).toBe("first");
  });
  it("finds the list row around a control that has its own data-state", () => {
    render(
      <ul>
        <ListItem isEntering={false} isExiting={false} onEntered={vi.fn()} onExited={vi.fn()}>
          <button type="button" data-state="idle" aria-label="Actions">
            more
          </button>
        </ListItem>
      </ul>,
    );
    const trigger = screen.getByRole("button", { name: "Actions" });

    expect(findListRowOf(trigger)).toBe(trigger.closest("li"));
  });

  it("moves focus to the next row when a dialog returns focus to a control in the removed row", async () => {
    const Harness = ({ exitingId }: { exitingId: string | null }) => (
      <ul>
        {["first", "second", "third"].map((name) => (
          <ListItem
            key={name}
            isEntering={false}
            isExiting={exitingId === name}
            onEntered={vi.fn()}
            onExited={vi.fn()}
          >
            <button type="button" data-state="idle" aria-label={`${name} actions`}>
              {name}
            </button>
          </ListItem>
        ))}
      </ul>
    );
    const { rerender } = render(<Harness exitingId={null} />);
    const trigger = screen.getByRole("button", { name: "second actions" });
    trigger.focus();

    rerender(<Harness exitingId="second" />);
    trigger.blur();

    await waitFor(() => expect(document.activeElement?.textContent).toBe("third"));
  });
});
