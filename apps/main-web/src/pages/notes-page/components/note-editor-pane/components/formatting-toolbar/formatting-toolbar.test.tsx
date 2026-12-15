// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FormattingToolbar } from "./formatting-toolbar.js";

const renderToolbar = (props: { docked?: boolean; keyboardInset?: number } = {}) => {
  const onFormat = vi.fn();
  render(<FormattingToolbar onFormat={onFormat} onLink={vi.fn()} {...props} />);
  return { onFormat };
};

describe("FormattingToolbar", () => {
  it("applies the bold format when the bold button is pressed", () => {
    const { onFormat } = renderToolbar();
    fireEvent.click(screen.getByTestId("toolbar-bold"));
    expect(onFormat).toHaveBeenCalledWith("bold");
  });

  it("docks to the bottom edge above the keyboard inset", () => {
    renderToolbar({ docked: true, keyboardInset: 300 });
    expect(screen.getByTestId("formatting-toolbar")).toHaveStyle({
      position: "fixed",
      bottom: "300px",
    });
  });

  it("stays inside its pane and scrolls sideways instead of widening the page", () => {
    renderToolbar();
    expect(screen.getByTestId("formatting-toolbar")).toHaveStyle({
      maxWidth: "100%",
      overflowX: "auto",
    });
  });

  it("sits at the bottom edge when the keyboard is closed", () => {
    renderToolbar({ docked: true, keyboardInset: 0 });
    expect(screen.getByTestId("formatting-toolbar")).toHaveStyle({ bottom: "0px" });
  });
});
