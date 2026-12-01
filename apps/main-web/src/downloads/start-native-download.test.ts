// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it, vi } from "vitest";
import { startNativeDownload } from "./start-native-download.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("startNativeDownload", () => {
  it("clicks a detached link to the ticket URL and removes it again", () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    startNativeDownload("http://localhost/api/file-content/ticket", "Notes.txt");

    expect(click).toHaveBeenCalledOnce();
    expect(document.querySelector("a[download]")).toBeNull();
  });

  it("never creates an object URL or a Blob for the content", () => {
    const createObjectUrl = vi.fn(() => "blob:unused");
    URL.createObjectURL = createObjectUrl;
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    startNativeDownload("http://localhost/api/file-content/ticket", "Notes.txt");

    expect(createObjectUrl).not.toHaveBeenCalled();
  });
});
