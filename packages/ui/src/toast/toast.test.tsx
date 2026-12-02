// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, fireEvent, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { Toast } from "./toast.js";

const renderToast = (overrides: Partial<Parameters<typeof Toast>[0]> = {}) =>
  renderWithI18n(
    <Toast
      tone="success"
      textId="toastTest.moved"
      values={{ name: "Photos" }}
      durationMs={5000}
      open
      onDismiss={vi.fn()}
      {...overrides}
    />,
  );

describe("Toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows its message with a tone marker and a dismiss control", () => {
    renderToast();

    expect(screen.getByTestId("toast")).toHaveAttribute("data-tone", "success");
    expect(screen.getByTestId("toast")).toHaveTextContent('"Photos" was moved to the trash.');
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveAttribute(
      "data-testid",
      "toast-dismiss",
    );
  });

  it("shows the reason under the message for an error", () => {
    renderToast({
      tone: "error",
      textId: "toastTest.failed",
      values: undefined,
      reasonTextId: "toastTest.reason",
    });

    expect(screen.getByTestId("toast")).toHaveAttribute("data-tone", "error");
    expect(screen.getByTestId("toast")).toHaveTextContent("This file is too large to upload.");
  });

  it("calls onAction from its action button and leaves the toast in place", () => {
    const onAction = vi.fn();
    const onDismiss = vi.fn();
    renderToast({ action: { textId: "toastTest.undo", onAction }, onDismiss });

    fireEvent.click(screen.getByTestId("toast-action"));

    expect(onAction).toHaveBeenCalledOnce();
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("calls onDismiss from the dismiss control", () => {
    const onDismiss = vi.fn();
    renderToast({ onDismiss });

    fireEvent.click(screen.getByTestId("toast-dismiss"));

    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("dismisses on Escape and stops the key from reaching the page", () => {
    const onDismiss = vi.fn();
    const onPageKey = vi.fn();
    renderWithI18n(
      <div onKeyDown={onPageKey}>
        <Toast
          tone="info"
          textId="toastTest.moved"
          values={{ name: "A" }}
          durationMs={5000}
          open
          onDismiss={onDismiss}
        />
      </div>,
    );

    fireEvent.keyDown(screen.getByTestId("toast"), { key: "Escape" });

    expect(onDismiss).toHaveBeenCalledOnce();
    expect(onPageKey).not.toHaveBeenCalled();
  });

  it("marks itself closed while it exits and reports the exit once gone", () => {
    const onExited = vi.fn();
    const { rerender } = renderToast({ onExited });

    rerender(
      <Toast
        tone="success"
        textId="toastTest.moved"
        values={{ name: "Photos" }}
        durationMs={5000}
        open={false}
        onDismiss={vi.fn()}
        onExited={onExited}
      />,
    );

    expect(onExited).toHaveBeenCalledOnce();
    expect(screen.queryByTestId("toast")).not.toBeInTheDocument();
  });

  it("dismisses itself when its duration runs out", () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    renderToast({ durationMs: 1000, onDismiss });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it.each(["success", "info", "error"] as const)(
    "has no axe violations for a %s toast",
    async (tone) => {
      const { container } = renderWithI18n(
        <main>
          <Toast
            tone={tone}
            textId="toastTest.moved"
            values={{ name: "Photos" }}
            durationMs={5000}
            open
            onDismiss={vi.fn()}
            action={{ textId: "toastTest.undo", onAction: vi.fn() }}
          />
        </main>,
      );

      const result = await axe.run(container);

      expect(result.violations).toEqual([]);
    },
  );
});
