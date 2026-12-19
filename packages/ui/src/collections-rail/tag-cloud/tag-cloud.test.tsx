// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../test/render-with-i18n.js";
import { TagCloud } from "./tag-cloud.js";
import type { TagCloudEntry, TagCloudProps } from "./types.js";

const entries = (count: number): TagCloudEntry[] =>
  Array.from({ length: count }, (_, index) => ({
    tag: `tag${index}`,
    count: index + 1,
    to: `/tag${index}`,
    active: index === 0,
  }));

const props = (overrides: Partial<TagCloudProps> = {}): TagCloudProps => ({
  labels: {
    heading: "test.tags",
    empty: "test.tagsEmpty",
    showFewer: "test.showFewer",
    showMore: "test.showMore",
  },
  testIds: { section: "rail-tags", tag: "rail-tag", toggle: "rail-tags-toggle" },
  status: "ready",
  entries: entries(7),
  limit: 5,
  onRetry: vi.fn(),
  renderLink: (to, linkProps) => (
    <a
      href={to}
      style={linkProps.style}
      aria-current={linkProps["aria-current"]}
      data-testid={linkProps["data-testid"]}
    >
      {linkProps.children}
    </a>
  ),
  ...overrides,
});

describe("TagCloud", () => {
  it("shows the first tags and a toggle with the number of hidden tags", () => {
    renderWithI18n(<TagCloud {...props()} />);

    expect(screen.getAllByTestId("rail-tag")).toHaveLength(5);
    expect(screen.getByTestId("rail-tags-toggle")).toHaveTextContent("Show 2 more");
  });

  it("reveals all tags and offers to show fewer after the toggle is pressed", () => {
    renderWithI18n(<TagCloud {...props()} />);

    fireEvent.click(screen.getByTestId("rail-tags-toggle"));

    expect(screen.getAllByTestId("rail-tag")).toHaveLength(7);
    expect(screen.getByTestId("rail-tags-toggle")).toHaveTextContent("Show fewer");
  });

  it("marks the active tag as current", () => {
    renderWithI18n(<TagCloud {...props()} />);

    expect(screen.getAllByTestId("rail-tag")[0]).toHaveAttribute("aria-current", "true");
    expect(screen.getAllByTestId("rail-tag")[1]).not.toHaveAttribute("aria-current");
  });

  it("shows the empty line when there are no tags", () => {
    renderWithI18n(<TagCloud {...props({ entries: [] })} />);

    expect(screen.getByText("No tags yet")).toBeInTheDocument();
  });

  it("shows an error with a retry that calls the handler", () => {
    const onRetry = vi.fn();
    renderWithI18n(<TagCloud {...props({ status: "failed", onRetry })} />);

    fireEvent.click(screen.getByRole("button"));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
