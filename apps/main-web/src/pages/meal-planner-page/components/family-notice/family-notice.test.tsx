// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FamilyNotice } from "./family-notice.js";

describe("FamilyNotice", () => {
  afterEach(cleanup);

  it("tells a view-only member that the plan can only be viewed", () => {
    render(<FamilyNotice status="ready" access="view" onRetry={vi.fn()} />);

    expect(screen.getByRole("status")).toHaveTextContent("You can view the family plan.");
  });

  it("says nothing to a member who can edit", () => {
    render(<FamilyNotice status="ready" access="edit" onRetry={vi.fn()} />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("offers to retry when the members could not be loaded", () => {
    const onRetry = vi.fn();
    render(<FamilyNotice status="failed" access={undefined} onRetry={onRetry} />);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalled();
  });
});
