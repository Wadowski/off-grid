// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { openKeptCopy } from "./open-kept-copy.js";

describe("openKeptCopy", () => {
  it("opens the copy in the same owner and folder", async () => {
    const navigate = vi.fn();
    await openKeptCopy(
      () => Promise.resolve("copy-1"),
      "Copy of Gift ideas",
      { owner: "personal", folder: "all" },
      navigate,
    );
    expect(navigate).toHaveBeenCalledWith("/notes/personal/all/copy-1");
  });

  it("stays on the current note when no copy was created", async () => {
    const navigate = vi.fn();
    await openKeptCopy(
      () => Promise.resolve(null),
      "Copy",
      { owner: "personal", folder: "all" },
      navigate,
    );
    expect(navigate).not.toHaveBeenCalled();
  });
});
