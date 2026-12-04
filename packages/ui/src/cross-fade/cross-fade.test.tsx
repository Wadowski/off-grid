// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CrossFade } from "./cross-fade.js";
import { SKELETON_DELAY_MS } from "./constants.js";

const renderCrossFade = (isLoading: boolean) =>
  render(
    <CrossFade isLoading={isLoading} skeleton={<span>Loading devices</span>}>
      <span>Phone</span>
    </CrossFade>,
  );

describe("CrossFade", () => {
  it("shows the skeleton and no content while loading", () => {
    vi.useFakeTimers();
    renderCrossFade(true);
    act(() => {
      vi.advanceTimersByTime(SKELETON_DELAY_MS);
    });

    expect(screen.getByText("Loading devices")).toBeDefined();
    expect(screen.queryByText("Phone")).toBeNull();
    vi.useRealTimers();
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

  describe("skeleton delay", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("never shows the skeleton for a load that settles inside the delay", () => {
      const { rerender } = renderCrossFade(true);
      act(() => {
        vi.advanceTimersByTime(SKELETON_DELAY_MS - 1);
      });
      expect(screen.queryByText("Loading devices")).toBeNull();

      rerender(
        <CrossFade isLoading={false} skeleton={<span>Loading devices</span>}>
          <span>Phone</span>
        </CrossFade>,
      );

      expect(screen.queryByText("Loading devices")).toBeNull();
      expect(screen.getByText("Phone")).toBeDefined();
    });

    it("shows the skeleton once the load has been running for the delay", () => {
      renderCrossFade(true);

      act(() => {
        vi.advanceTimersByTime(SKELETON_DELAY_MS);
      });

      expect(screen.getByText("Loading devices")).toBeDefined();
    });
  });
  it("lets the content fill the height its parent gives it when fill is set", () => {
    const { container } = render(
      <CrossFade isLoading={false} skeleton={<span>Loading devices</span>} fill>
        <span>Phone</span>
      </CrossFade>,
    );

    const wrapper = container.querySelector<HTMLElement>(".og-cross-fade");
    const content = screen.getByText("Phone").parentElement;

    expect(wrapper?.style.flex).toBe("1 1 0%");
    expect(wrapper?.style.minHeight).toBe("0px");
    expect(content?.style.display).toBe("flex");
    expect(content?.style.minHeight).toBe("0px");
  });

  it("adds no fill styles by default", () => {
    const { container } = renderCrossFade(false);

    expect(
      container.querySelector<HTMLElement>(".og-cross-fade")?.getAttribute("style"),
    ).toBeNull();
  });
});
