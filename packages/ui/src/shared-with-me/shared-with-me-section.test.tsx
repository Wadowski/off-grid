// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, within } from "@testing-library/react";
import i18next from "i18next";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { SharedWithMeSection } from "./shared-with-me-section.js";
import type { SharedWithMeLabels, SharedWithMeSectionProps, SharedWithMeTestIds } from "./types.js";

const i18n = i18next.createInstance();
await i18n.init({
  lng: "en",
  resources: {
    en: {
      translation: {
        "test.heading": "Shared with me",
        "test.count": "{{count}} shared",
        "test.loadFailed": "Could not load",
        "test.emptyTitle": "Nothing yet",
        "test.emptyHint": "Shared items appear here.",
      },
    },
  },
});

const labels: SharedWithMeLabels = {
  heading: "test.heading",
  countTextId: "test.count",
  loadFailed: "test.loadFailed",
  emptyTitle: "test.emptyTitle",
  emptyHint: "test.emptyHint",
  groupLabel: (name) => `Shared by ${name}`,
};

const testIds: SharedWithMeTestIds = {
  section: "section-test",
  error: "error-test",
  empty: "empty-test",
  skeleton: "skeleton-test",
  sharer: "sharer-test",
};

const renderSection = (overrides: Partial<SharedWithMeSectionProps> = {}) => {
  const props: SharedWithMeSectionProps = {
    labels,
    testIds,
    status: "ready",
    groups: [],
    count: 0,
    onRetry: vi.fn(),
    renderItem: (sharerId, item) => <a href={`/x/${sharerId}/${item.id}`}>{item.title}</a>,
    ...overrides,
  };
  return render(
    <I18nextProvider i18n={i18n}>
      <SharedWithMeSection {...props} />
    </I18nextProvider>,
  );
};

const groups = [
  {
    sharedByUserId: "u1",
    sharedByDisplayName: "Ben",
    items: [
      { id: "n1", title: "Trip plan" },
      { id: "n2", title: "Chores" },
    ],
  },
];

describe("SharedWithMeSection", () => {
  it("groups the items under the person who shared them, with a count", () => {
    renderSection({ groups, count: 2 });

    const sharer = screen.getByTestId("sharer-test");
    expect(within(sharer).getByText("Ben")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Shared by Ben" })).toBeInTheDocument();
    expect(screen.getByText("2 shared")).toBeInTheDocument();
  });

  it("renders each item with the render slot it is given", () => {
    renderSection({ groups, count: 2 });

    expect(screen.getByRole("link", { name: "Trip plan" })).toHaveAttribute("href", "/x/u1/n1");
  });

  it("shows the empty hint when there are no groups", () => {
    renderSection();

    expect(screen.getByTestId("empty-test")).toHaveTextContent("Nothing yet");
  });

  it("offers a retry when loading failed", () => {
    const onRetry = vi.fn();
    renderSection({ status: "failed", onRetry });

    fireEvent.click(within(screen.getByTestId("error-test")).getByRole("button"));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows the skeleton while loading", () => {
    renderSection({ status: "loading" });

    expect(screen.getByTestId("skeleton-test")).toBeInTheDocument();
  });
});
