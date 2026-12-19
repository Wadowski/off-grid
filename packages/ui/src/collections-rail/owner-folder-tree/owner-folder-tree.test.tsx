// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../test/render-with-i18n.js";
import type { TreeNode } from "../../tree/types.js";
import { OwnerFolderTree } from "./owner-folder-tree.js";
import type { OwnerFolderTreeProps } from "./types.js";

const parent: TreeNode = {
  id: "parent",
  label: "Recipes",
  icon: "folder",
  caption: "3",
  hasChildren: true,
  disabled: false,
  children: [
    {
      id: "child",
      label: "Soups",
      icon: "folder",
      caption: "1",
      hasChildren: false,
      disabled: false,
      children: [],
    },
  ],
};

const props = (overrides: Partial<OwnerFolderTreeProps> = {}): OwnerFolderTreeProps => ({
  label: "Personal folders",
  nodes: [parent],
  selectedFolderId: null,
  onSelectFolder: vi.fn(),
  testId: "rail-personal-folders",
  nodeTestIdPrefix: "rail-folder-",
  ...overrides,
});

describe("OwnerFolderTree", () => {
  it("lists the top-level folders with the node test id prefix", () => {
    renderWithI18n(<OwnerFolderTree {...props()} />);

    expect(screen.getByTestId("rail-folder-parent")).toBeInTheDocument();
    expect(screen.queryByTestId("rail-folder-child")).toBeNull();
  });

  it("expands a folder with children when its toggle is pressed", () => {
    renderWithI18n(<OwnerFolderTree {...props()} />);

    fireEvent.keyDown(screen.getByTestId("rail-folder-parent"), { key: "ArrowRight" });

    expect(screen.getByTestId("rail-folder-child")).toBeInTheDocument();
  });

  it("passes the selected folder up when a folder is clicked", () => {
    const onSelectFolder = vi.fn();
    renderWithI18n(<OwnerFolderTree {...props({ onSelectFolder })} />);

    fireEvent.click(screen.getByText("Recipes"));

    expect(onSelectFolder).toHaveBeenCalledWith("parent");
  });
});
