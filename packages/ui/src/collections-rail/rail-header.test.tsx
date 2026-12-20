// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RailHeader } from "./rail-header.js";

describe("RailHeader", () => {
  it("shows the heading and a new folder button that calls its handler", () => {
    const onNewFolder = vi.fn();
    render(<RailHeader heading="Collections" onNewFolder={onNewFolder} />);

    fireEvent.click(screen.getByTestId("rail-new-folder-icon"));

    expect(onNewFolder).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Collections")).toBeInTheDocument();
  });

  it("shows no new folder button without a handler", () => {
    render(<RailHeader heading="Lists" />);

    expect(screen.queryByTestId("rail-new-folder-icon")).toBeNull();
  });
});
