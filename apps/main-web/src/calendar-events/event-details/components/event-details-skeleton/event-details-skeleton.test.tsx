// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EventDetailsSkeleton } from "./event-details-skeleton.js";

describe("EventDetailsSkeleton", () => {
  it("renders one status group with the event details test id", () => {
    render(<EventDetailsSkeleton layout="page" />);

    expect(screen.getByTestId("event-details-skeleton")).toHaveAttribute("role", "status");
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });
});
