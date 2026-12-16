// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { MobileEditorHeader } from "./mobile-editor-header.js";

const renderHeader = (overrides: Partial<Parameters<typeof MobileEditorHeader>[0]> = {}) => {
  const onModeChange = vi.fn();
  render(
    <MemoryRouter>
      <MobileEditorHeader
        backTo="/notes/personal/folder-1"
        backLabel={{ kind: "folder", name: "Recipes" }}
        mode="preview"
        onModeChange={onModeChange}
        {...overrides}
      />
    </MemoryRouter>,
  );
  return { onModeChange };
};

describe("MobileEditorHeader", () => {
  it("links back to the folder the note came from, named after that folder", () => {
    renderHeader();
    const back = screen.getByRole("link", { name: "Back to Recipes" });
    expect(back).toHaveAttribute("href", "/notes/personal/folder-1");
    expect(back).toHaveTextContent("Recipes");
  });

  it("names the back link after a smart view", () => {
    renderHeader({ backLabel: { kind: "smartView", textId: "notes.rail.allNotes" } });
    expect(screen.getByRole("link", { name: "Back to All Notes" })).toBeInTheDocument();
  });

  it("shows the Preview and Raw toggle and reports the chosen mode", () => {
    const { onModeChange } = renderHeader();
    expect(screen.getByRole("button", { name: "Preview" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Raw" }));
    expect(onModeChange).toHaveBeenCalledWith("raw");
  });

  it("hides the mode toggle when no mode is given", () => {
    renderHeader({ mode: undefined, onModeChange: undefined });
    expect(screen.queryByRole("button", { name: "Preview" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Recipes" })).toBeInTheDocument();
  });

  it("renders the trailing actions in a second row, apart from the back link and toggle", () => {
    renderHeader({ trailing: <span data-testid="extra-action">Share</span> });
    const actionsRow = screen.getByTestId("mobile-editor-actions-row");
    expect(within(actionsRow).getByTestId("extra-action")).toBeInTheDocument();
    expect(within(actionsRow).queryByRole("button", { name: "Preview" })).not.toBeInTheDocument();
    expect(within(actionsRow).queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders no second row when there are no trailing actions", () => {
    renderHeader();
    expect(screen.queryByTestId("mobile-editor-actions-row")).not.toBeInTheDocument();
  });

  it("renders no second row when the trailing actions are null", () => {
    renderHeader({ trailing: null });
    expect(screen.queryByTestId("mobile-editor-actions-row")).not.toBeInTheDocument();
  });
});
