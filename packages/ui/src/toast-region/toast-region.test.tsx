// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import type { ToastRegionEntry } from "./types.js";
import { ToastRegion } from "./toast-region.js";

const entry = (
  id: string,
  tone: ToastRegionEntry["tone"],
  textId: ToastRegionEntry["textId"] = "toastTest.moved",
): ToastRegionEntry => ({
  id,
  tone,
  textId,
  values: { name: id },
  durationMs: 5000,
  open: true,
});

describe("ToastRegion", () => {
  it("has a labelled region with polite and alert live regions before any toast", () => {
    renderWithI18n(
      <ToastRegion placement="bottom-start" toasts={[]} onDismiss={vi.fn()} onExited={vi.fn()} />,
    );

    expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.getByTestId("toast-polite-region")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByTestId("toast-alert-region")).toBeEmptyDOMElement();
  });

  it("puts success and info toasts in the polite status region", () => {
    renderWithI18n(
      <ToastRegion
        placement="bottom-start"
        toasts={[entry("a", "success"), entry("b", "info")]}
        onDismiss={vi.fn()}
        onExited={vi.fn()}
      />,
    );

    expect(screen.getByTestId("toast-polite-region")).toHaveTextContent(
      '"a" was moved to the trash.',
    );
    expect(screen.getByTestId("toast-polite-region")).toHaveTextContent(
      '"b" was moved to the trash.',
    );
  });

  it("puts error toasts in the alert region", () => {
    renderWithI18n(
      <ToastRegion
        placement="top"
        toasts={[entry("c", "error", "toastTest.failed")]}
        onDismiss={vi.fn()}
        onExited={vi.fn()}
      />,
    );

    expect(screen.getByTestId("toast-alert-region")).toHaveTextContent("Could not undo.");
    expect(screen.getByTestId("toast-polite-region")).toBeEmptyDOMElement();
  });

  it("reports the id of the toast whose dismiss control was used", () => {
    const onDismiss = vi.fn();
    renderWithI18n(
      <ToastRegion
        placement="bottom-start"
        toasts={[entry("first", "success"), entry("second", "success")]}
        onDismiss={onDismiss}
        onExited={vi.fn()}
      />,
    );

    fireEvent.click(screen.getAllByTestId("toast-dismiss")[1]!);

    expect(onDismiss).toHaveBeenCalledWith("second");
  });

  it("reports the id of a toast once its exit has finished", () => {
    const onExited = vi.fn();
    renderWithI18n(
      <ToastRegion
        placement="bottom-start"
        toasts={[{ ...entry("gone", "info"), open: false }]}
        onDismiss={vi.fn()}
        onExited={onExited}
      />,
    );

    expect(onExited).toHaveBeenCalledWith("gone");
  });

  it("reports a closed toast only once, even when the region renders again", () => {
    const onExited = vi.fn();
    const closedToasts = [{ ...entry("gone", "info"), open: false }];
    const renderRegion = () => (
      <ToastRegion
        placement="bottom-start"
        toasts={closedToasts}
        onDismiss={vi.fn()}
        onExited={(id) => onExited(id)}
      />
    );
    const { rerender } = renderWithI18n(renderRegion());

    rerender(renderRegion());
    rerender(renderRegion());

    expect(onExited).toHaveBeenCalledTimes(1);
    expect(onExited).toHaveBeenCalledWith("gone");
  });
});
