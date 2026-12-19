// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListStatus } from "./mobile-list-status.js";
import type { MobileListStatusProps } from "./types.js";

const props = (overrides: Partial<MobileListStatusProps> = {}): MobileListStatusProps => ({
  labels: { loadFailed: "test.loadFailed", retry: "test.retry", empty: "test.emptyTitle" },
  testIds: { skeleton: "skeleton", error: "error", retry: "retry", empty: "empty" },
  state: { kind: "loading" },
  ...overrides,
});

describe("MobileListStatus", () => {
  it("shows a busy skeleton while loading", () => {
    renderWithI18n(<MobileListStatus {...props()} />);

    expect(screen.getByTestId("skeleton")).toHaveAttribute("aria-busy", "true");
  });

  it("shows the error with a retry button that calls onRetry", () => {
    const onRetry = vi.fn();
    renderWithI18n(<MobileListStatus {...props({ state: { kind: "failed", onRetry } })} />);

    expect(screen.getByTestId("error")).toHaveAttribute("role", "alert");
    fireEvent.click(screen.getByTestId("retry"));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows the empty text id it is given", () => {
    renderWithI18n(
      <MobileListStatus {...props({ state: { kind: "empty", emptyTextId: "test.emptyTitle" } })} />,
    );

    expect(screen.getByTestId("empty")).toHaveTextContent("Nothing here");
  });
});
