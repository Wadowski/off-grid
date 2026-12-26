// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FamilyMemberListSkeleton } from "./family-member-list-skeleton.js";

describe("FamilyMemberListSkeleton", () => {
  it("renders one status group with the members test id and one avatar row per member slot", () => {
    const { container } = render(<FamilyMemberListSkeleton />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("family-members-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(9);
  });
});
