// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FileDetailsTabs } from "./file-details-tabs.js";

describe("FileDetailsTabs", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the Details, Links and Activity tabs in that order", () => {
    render(
      <FileDetailsTabs value="details" linkCount={null} activityCount={null} onChange={vi.fn()} />,
    );

    const group = screen.getByRole("group", { name: "File sections" });
    const labels = within(group)
      .getAllByRole("button")
      .map((option) => option.textContent);
    expect(labels).toEqual(["Details", "Links", "Activity"]);
  });

  it("shows the activity count beside the Activity tab", () => {
    render(
      <FileDetailsTabs value="details" linkCount={null} activityCount={3} onChange={vi.fn()} />,
    );

    expect(screen.getByTestId("file-details-activity-count")).toHaveTextContent("3");
    expect(screen.getByTestId("segmented-option-activity")).toHaveTextContent("Activity");
  });

  it("shows no activity count while the activity is not loaded", () => {
    render(
      <FileDetailsTabs value="details" linkCount={null} activityCount={null} onChange={vi.fn()} />,
    );

    expect(screen.queryByTestId("file-details-activity-count")).not.toBeInTheDocument();
  });

  it("shows the link count beside the Links tab when there is one", () => {
    render(
      <FileDetailsTabs value="details" linkCount={2} activityCount={null} onChange={vi.fn()} />,
    );

    expect(screen.getByTestId("file-details-links-count")).toHaveTextContent("2");
    expect(screen.getByTestId("segmented-option-links")).toHaveTextContent("Links");
  });

  it("shows no link count when the links are not counted yet", () => {
    render(
      <FileDetailsTabs value="details" linkCount={null} activityCount={null} onChange={vi.fn()} />,
    );

    expect(screen.queryByTestId("file-details-links-count")).not.toBeInTheDocument();
  });

  it("reports the Links tab when it is chosen", () => {
    const onChange = vi.fn();
    render(
      <FileDetailsTabs value="details" linkCount={null} activityCount={1} onChange={onChange} />,
    );

    fireEvent.click(screen.getByTestId("segmented-option-links"));

    expect(onChange).toHaveBeenCalledWith("links");
  });

  it("reports the Activity tab when it is chosen", () => {
    const onChange = vi.fn();
    render(
      <FileDetailsTabs value="details" linkCount={null} activityCount={1} onChange={onChange} />,
    );

    fireEvent.click(screen.getByTestId("segmented-option-activity"));

    expect(onChange).toHaveBeenCalledWith("activity");
  });
});
