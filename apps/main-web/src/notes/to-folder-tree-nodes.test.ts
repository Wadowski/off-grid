// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toFolderTreeNodes } from "./to-folder-tree-nodes.js";
import type { NoteFolder } from "./types.js";

const folder = (id: string, name: string, parentId: string | null, noteCount = 0) =>
  ({ id, name, parentId, noteCount }) as unknown as NoteFolder;

describe("toFolderTreeNodes", () => {
  it("nests folders under their parent and sorts siblings by name", () => {
    const nodes = toFolderTreeNodes([
      folder("b", "Soups", "root"),
      folder("root", "Recipes", null, 3),
      folder("a", "Breakfast", "root", 1),
    ]);
    expect(nodes).toHaveLength(1);
    expect(nodes[0]?.label).toBe("Recipes");
    expect(nodes[0]?.caption).toBe("3");
    expect(nodes[0]?.children?.map((child) => child.label)).toEqual(["Breakfast", "Soups"]);
    expect(nodes[0]?.hasChildren).toBe(true);
  });

  it("places a folder whose parent is missing at the root", () => {
    const nodes = toFolderTreeNodes([folder("orphan", "Loose", "gone")]);
    expect(nodes.map((node) => node.id)).toEqual(["orphan"]);
    expect(nodes[0]?.hasChildren).toBe(false);
  });

  it("keeps nesting deeper than five levels", () => {
    const chain = ["l1", "l2", "l3", "l4", "l5", "l6"].map((id, index) =>
      folder(id, id, index === 0 ? null : (["l1", "l2", "l3", "l4", "l5"][index - 1] ?? null)),
    );
    let node = toFolderTreeNodes(chain)[0];
    let depth = 1;
    while (node?.children?.[0]) {
      node = node.children[0];
      depth += 1;
    }
    expect(depth).toBe(6);
  });
});
