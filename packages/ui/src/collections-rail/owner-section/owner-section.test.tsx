// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../test/render-with-i18n.js";
import type { TreeNode } from "../../tree/types.js";
import type { RailSectionLink } from "../types.js";
import { OwnerSection } from "./owner-section.js";
import type { OwnerSectionProps } from "./types.js";

const link = (overrides: Partial<RailSectionLink> = {}): RailSectionLink => ({
  key: "all",
  to: "/all",
  icon: "description",
  selected: false,
  count: 4,
  labelTextId: "test.allItems",
  testId: "rail-all",
  ...overrides,
});

const node: TreeNode = {
  id: "folder-1",
  label: "Recipes",
  icon: "folder",
  caption: "2",
  hasChildren: false,
  disabled: false,
  children: [],
};

const props = (overrides: Partial<OwnerSectionProps> = {}): OwnerSectionProps => ({
  testIds: {
    section: "rail-personal",
    error: "rail-personal-error",
    empty: "rail-personal-empty",
    tree: "rail-personal-folders",
    nodePrefix: "rail-folder-",
  },
  emptyLabels: { titleTextId: "test.folderEmptyTitle", hintTextId: "test.folderEmptyHint" },
  heading: "Personal",
  icon: "person",
  status: "ready",
  treeLabel: "Personal",
  leadingLinks: [link()],
  trailingLinks: [link({ key: "archived", labelTextId: "test.archived", testId: "rail-archived" })],
  nodes: [node],
  selectedFolderId: null,
  onSelectFolder: vi.fn(),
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
  onRetry: vi.fn(),
  ...overrides,
});

describe("OwnerSection", () => {
  it("renders the leading and trailing links around the folder tree", () => {
    renderWithI18n(<OwnerSection {...props()} />);

    expect(screen.getByTestId("rail-all")).toHaveAttribute("href", "/all");
    expect(screen.getByTestId("rail-archived")).toBeInTheDocument();
    expect(screen.getByTestId("rail-personal-folders")).toBeInTheDocument();
  });

  it("shows the empty line instead of a tree when there are no folders", () => {
    renderWithI18n(<OwnerSection {...props({ nodes: [] })} />);

    expect(screen.getByTestId("rail-personal-empty")).toHaveTextContent("No folders yet");
    expect(screen.queryByTestId("rail-personal-folders")).toBeNull();
  });

  it("shows an error with a retry that calls the handler", () => {
    const onRetry = vi.fn();
    renderWithI18n(<OwnerSection {...props({ status: "failed", onRetry })} />);

    fireEvent.click(screen.getByRole("button"));

    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("rail-all")).toBeNull();
  });

  it("renders nothing below the heading while loading", () => {
    renderWithI18n(<OwnerSection {...props({ status: "loading" })} />);

    expect(screen.getByTestId("rail-personal")).toBeInTheDocument();
    expect(screen.queryByTestId("rail-all")).toBeNull();
  });
});
