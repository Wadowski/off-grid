// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeaderSearch } from "./header-search.js";

describe("HeaderSearch", () => {
  afterEach(() => {
    cleanup();
  });

  it("is a button named by its visible text that announces the shortcut", () => {
    render(<HeaderSearch onOpen={vi.fn()} onPreload={vi.fn()} />);

    const trigger = screen.getByRole("button", { name: /Search events, notes, files and lists/ });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K");
  });

  it("calls onOpen when pressed", () => {
    const onOpen = vi.fn();
    render(<HeaderSearch onOpen={onOpen} onPreload={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /Search events, notes, files and lists/ }));

    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("starts loading the dialog when hovered or focused", () => {
    const onPreload = vi.fn();
    render(<HeaderSearch onOpen={vi.fn()} onPreload={onPreload} />);
    const trigger = screen.getByRole("button", { name: /Search events, notes, files and lists/ });

    fireEvent.pointerEnter(trigger);
    fireEvent.focus(trigger);

    expect(onPreload).toHaveBeenCalledTimes(2);
  });
});
