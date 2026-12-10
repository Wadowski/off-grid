// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BacklinksChip } from "./backlinks-chip.js";

describe("BacklinksChip", () => {
  afterEach(() => cleanup());

  it("shows the number of backlinks", () => {
    render(<BacklinksChip count={2} onActivate={vi.fn()} />);

    expect(screen.getByTestId("backlinks-chip")).toHaveTextContent("2 backlinks");
  });

  it("uses the singular for one backlink", () => {
    render(<BacklinksChip count={1} onActivate={vi.fn()} />);

    expect(screen.getByTestId("backlinks-chip")).toHaveTextContent("1 backlink");
  });

  it("shows zero backlinks when nothing links to the note", () => {
    render(<BacklinksChip count={0} onActivate={vi.fn()} />);

    expect(screen.getByTestId("backlinks-chip")).toHaveTextContent("0 backlinks");
  });

  it("controls the linked items section", () => {
    render(<BacklinksChip count={0} onActivate={vi.fn()} />);

    expect(screen.getByTestId("backlinks-chip")).toHaveAttribute(
      "aria-controls",
      "note-links-section",
    );
  });

  it("reports the activation when clicked", () => {
    const onActivate = vi.fn();
    render(<BacklinksChip count={3} onActivate={onActivate} />);

    fireEvent.click(screen.getByTestId("backlinks-chip"));

    expect(onActivate).toHaveBeenCalledOnce();
  });
});
