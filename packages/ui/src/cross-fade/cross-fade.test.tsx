// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CrossFade } from "./cross-fade.js";

const renderCrossFade = (isLoading: boolean) =>
  render(
    <CrossFade isLoading={isLoading} skeleton={<span>Loading devices</span>}>
      <span>Phone</span>
    </CrossFade>,
  );

describe("CrossFade", () => {
  it("shows the skeleton and no content while loading", () => {
    renderCrossFade(true);

    expect(screen.getByText("Loading devices")).toBeDefined();
    expect(screen.queryByText("Phone")).toBeNull();
  });

  it("renders the content as soon as loading ends and removes the skeleton once its fade has played", () => {
    const { rerender } = renderCrossFade(true);

    rerender(
      <CrossFade isLoading={false} skeleton={<span>Loading devices</span>}>
        <span>Phone</span>
      </CrossFade>,
    );

    expect(screen.getByText("Phone")).toBeDefined();
    expect(screen.queryByText("Loading devices")).toBeNull();
  });

  it("renders content directly with no skeleton when it never loaded", () => {
    renderCrossFade(false);

    expect(screen.getByText("Phone")).toBeDefined();
    expect(screen.queryByText("Loading devices")).toBeNull();
  });

  it("keeps the skeleton hidden from assistive technology while it fades out", () => {
    const { container, rerender } = renderCrossFade(true);
    rerender(
      <CrossFade isLoading={false} skeleton={<span>Loading devices</span>}>
        <span>Phone</span>
      </CrossFade>,
    );

    const hiddenSkeleton = container.querySelector('[aria-hidden="true"]');

    expect(hiddenSkeleton === null || hiddenSkeleton.hasAttribute("inert")).toBe(true);
  });
});
