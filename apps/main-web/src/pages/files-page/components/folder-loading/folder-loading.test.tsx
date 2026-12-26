// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FolderLoading } from "./folder-loading.js";
import type { FolderLoadingLayout } from "./types.js";

const renderLoading = (layout: FolderLoadingLayout) => {
  const { container } = render(<FolderLoading layout={layout} />);
  return { container, status: screen.getByRole("status") };
};

const placeholderCount = (container: HTMLElement) =>
  container.querySelectorAll("[aria-hidden='true'].og-skeleton").length;

describe("FolderLoading", () => {
  it("is a busy status with the stable test id and one hidden loading label", () => {
    const { status } = renderLoading("table");

    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveAttribute("data-testid", "files-folder-loading");
    expect(status).toHaveTextContent("Loading…");
  });

  it("draws table rows for the list layout", () => {
    const { status } = renderLoading("table");

    expect(placeholderCount(status)).toBe(6 * 4);
  });

  it("draws cards for the grid layout", () => {
    const { status } = renderLoading("grid");

    expect(placeholderCount(status)).toBe(8 * 3);
  });

  it("draws rows with an icon and two lines for the phone layout", () => {
    const { status } = renderLoading("phone");

    expect(placeholderCount(status)).toBe(6 * 3);
  });
});
