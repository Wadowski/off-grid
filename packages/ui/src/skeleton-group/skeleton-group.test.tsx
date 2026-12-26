// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { Skeleton } from "../skeleton/skeleton.js";
import { SkeletonGroup } from "./skeleton-group.js";

const renderGroup = (testId?: string) =>
  renderWithI18n(
    <SkeletonGroup testId={testId}>
      <Skeleton variant="line" />
      <Skeleton variant="circle" />
      <Skeleton variant="block" />
    </SkeletonGroup>,
  );

describe("SkeletonGroup", () => {
  it("is announced as busy status content", () => {
    renderGroup();

    const group = screen.getByRole("status");
    expect(group).toHaveAttribute("aria-busy", "true");
  });

  it("has exactly one loading label however many shapes it holds", () => {
    renderGroup();

    expect(screen.getAllByText("Loading…")).toHaveLength(1);
    expect(within(screen.getByRole("status")).getByText("Loading…")).toBeInTheDocument();
  });

  it("hides every shape from assistive technology", () => {
    const { container } = renderGroup();

    const shapes = container.querySelectorAll(".og-skeleton");
    expect(shapes).toHaveLength(3);
    shapes.forEach((shape) => {
      expect(shape.closest('[aria-hidden="true"]')).not.toBeNull();
    });
  });

  it("uses the stable default test id and accepts an override", () => {
    const { unmount } = renderGroup();
    expect(screen.getByTestId("skeleton-group")).toHaveAttribute("role", "status");
    unmount();

    renderGroup("files-loading");
    expect(screen.getByTestId("files-loading")).toHaveAttribute("role", "status");
  });

  it("announces the label it is given", () => {
    renderWithI18n(<SkeletonGroup labelTextId="files.entryActions.open">{null}</SkeletonGroup>);

    expect(screen.queryByText("Loading…")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Open");
  });
});
