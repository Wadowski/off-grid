// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GuestsSkeleton } from "./guests-skeleton.js";

describe("GuestsSkeleton", () => {
  it("renders one status group with the given test id", () => {
    render(<GuestsSkeleton rows={2} testId="guests-skeleton" />);

    expect(screen.getByTestId("guests-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });
});
