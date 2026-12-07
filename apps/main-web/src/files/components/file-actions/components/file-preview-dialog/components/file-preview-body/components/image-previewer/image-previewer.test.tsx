// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ImagePreviewer } from "./image-previewer.js";

afterEach(cleanup);

describe("ImagePreviewer", () => {
  it("shows the content URL as an image named after the file", () => {
    render(
      <ImagePreviewer
        src="http://localhost/api/file-content/ticket"
        name="Beach.png"
        download={vi.fn()}
        onFailure={vi.fn()}
      />,
    );

    const image = screen.getByRole("img", { name: "Beach.png" });
    expect(image).toHaveAttribute("src", "http://localhost/api/file-content/ticket");
    expect(image).toHaveAttribute("data-testid", "file-preview-image");
  });

  it("reports a failed load so the preview can offer a retry", () => {
    const onFailure = vi.fn();
    render(
      <ImagePreviewer
        src="http://localhost/api/file-content/ticket"
        name="Beach.png"
        download={vi.fn()}
        onFailure={onFailure}
      />,
    );

    fireEvent.error(screen.getByRole("img", { name: "Beach.png" }));

    expect(onFailure).toHaveBeenCalledOnce();
  });
});
