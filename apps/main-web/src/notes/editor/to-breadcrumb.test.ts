// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toBreadcrumb } from "./to-breadcrumb.js";

const folders = [{ id: "folder-1", name: "Recipes" }] as never;

describe("toBreadcrumb", () => {
  it("labels a smart view with its title text id", () => {
    expect(toBreadcrumb("pinned", folders)).toEqual({
      kind: "smartView",
      textId: "notes.rail.pinned",
    });
  });

  it("labels a folder with its name", () => {
    expect(toBreadcrumb("folder-1", folders)).toEqual({ kind: "folder", name: "Recipes" });
  });

  it("returns null for a folder that is not known", () => {
    expect(toBreadcrumb("folder-9", folders)).toBeNull();
  });
});
