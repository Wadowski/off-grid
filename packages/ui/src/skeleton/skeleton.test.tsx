// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./skeleton.js";

const renderSkeleton = (element: ReactElement) => {
  const { container } = render(element);
  return container.firstElementChild as HTMLElement;
};

describe("Skeleton", () => {
  it("renders a decorative shimmering block that is hidden from assistive technology", () => {
    const block = renderSkeleton(<Skeleton testId="block" />);

    expect(block).toHaveAttribute("aria-hidden", "true");
    expect(block).toHaveAttribute("data-testid", "block");
    expect(block).toHaveClass("og-skeleton");
  });

  it.each([
    ["line", "100%", "var(--og-space-3)", "var(--og-radius-sm)"],
    ["block", "100%", "4rem", "var(--og-radius-sm)"],
    ["circle", "var(--og-space-5)", "var(--og-space-5)", "var(--og-radius-full)"],
    ["avatar", "var(--og-space-10)", "var(--og-space-10)", "var(--og-radius-full)"],
  ] as const)(
    "sizes the %s variant from its defaults and rounds it with the matching radius",
    (variant, width, height, radius) => {
      const shape = renderSkeleton(<Skeleton variant={variant} />);

      expect(shape.style.width).toBe(width);
      expect(shape.style.height).toBe(height);
      expect(shape.style.borderRadius).toBe(radius);
    },
  );

  it("uses the block variant when no variant is given", () => {
    const shape = renderSkeleton(<Skeleton />);

    expect(shape.style.height).toBe("4rem");
    expect(shape.style.borderRadius).toBe("var(--og-radius-sm)");
  });

  it("lets width and height override the variant defaults", () => {
    const shape = renderSkeleton(<Skeleton variant="circle" width="3rem" height="1rem" />);

    expect(shape.style.width).toBe("3rem");
    expect(shape.style.height).toBe("1rem");
  });
});
