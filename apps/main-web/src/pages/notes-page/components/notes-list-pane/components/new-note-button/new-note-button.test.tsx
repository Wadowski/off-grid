// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NewNoteButton } from "./new-note-button.js";

describe("NewNoteButton", () => {
  it("shows the New note label and passes the press up", () => {
    const onCompose = vi.fn();
    render(<NewNoteButton composing={false} onCompose={onCompose} />);

    fireEvent.click(screen.getByTestId("notes-list-new-note"));

    expect(screen.getByRole("button", { name: "New note" })).toBeEnabled();
    expect(onCompose).toHaveBeenCalledTimes(1);
  });

  it("is busy while a note is being created", () => {
    render(<NewNoteButton composing onCompose={vi.fn()} />);

    expect(screen.getByTestId("notes-list-new-note")).toHaveAttribute("aria-busy", "true");
  });
});
