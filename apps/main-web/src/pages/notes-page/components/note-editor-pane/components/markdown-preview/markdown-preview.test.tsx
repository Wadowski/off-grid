// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MarkdownPreview } from "./markdown-preview.js";

const renderPreview = (content: string) => render(<MarkdownPreview content={content} />);

describe("MarkdownPreview", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders headings, quotes, lists, task items, code and emphasis", () => {
    const { container } = renderPreview(
      "# Shopping\n\n> Keep it simple\n\n- Milk\n- Eggs\n\n1. First\n\n- [x] Flour\n- [ ] Sugar\n\n`whisk` and **bold** and *soft*\n\n```\nblock code\n```",
    );
    expect(screen.getByRole("heading", { level: 1, name: "Shopping" })).toBeInTheDocument();
    expect(container.querySelector("blockquote")).toHaveTextContent("Keep it simple");
    expect(container.querySelectorAll("ul > li")).toHaveLength(4);
    expect(container.querySelector("ol > li")).toHaveTextContent("First");
    expect(container.querySelector("code")).toHaveTextContent("whisk");
    expect(container.querySelector("pre")).toHaveTextContent("block code");
    expect(container.querySelector("strong")).toHaveTextContent("bold");
    expect(container.querySelector("em")).toHaveTextContent("soft");
  });

  it("shows checked task items as checked and struck through", () => {
    const { container } = renderPreview("- [x] Flour\n- [ ] Sugar");
    const boxes = container.querySelectorAll("input[type=checkbox]");
    expect(boxes).toHaveLength(2);
    expect((boxes[0] as HTMLInputElement).checked).toBe(true);
    expect((boxes[1] as HTMLInputElement).checked).toBe(false);
    expect(container.querySelector("li span[style*=line-through]")).toHaveTextContent("Flour");
  });

  it("opens http and https links in a new tab without opener access", () => {
    renderPreview("[Guide](https://example.test/guide)");
    const link = screen.getByRole("link", { name: "Guide" });
    expect(link).toHaveAttribute("href", "https://example.test/guide");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("keeps mailto links", () => {
    renderPreview("[Write](mailto:anna@example.test)");
    expect(screen.getByRole("link", { name: "Write" })).toHaveAttribute(
      "href",
      "mailto:anna@example.test",
    );
  });

  it("shows an empty content note as a caption", () => {
    renderPreview("   ");
    expect(screen.getByText("Nothing here yet. Switch to Raw to write.")).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderPreview("# Title\n\n- [ ] Task\n\n[Link](https://example.test)");
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(results.violations).toEqual([]);
  });

  describe("unsafe markdown", () => {
    let alertSpy: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      alertSpy = vi.fn();
      vi.stubGlobal("alert", alertSpy);
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("never renders a script element", () => {
      const { container } = renderPreview("<script>window.alert(1)</script>\n\nSafe text");
      expect(container.querySelector("script")).toBeNull();
      expect(alertSpy).not.toHaveBeenCalled();
    });

    it("never renders an element with an event handler from raw html", () => {
      const { container } = renderPreview(
        '<img src=x onerror="window.alert(1)">\n\n<iframe src="https://example.test"></iframe>',
      );
      expect(container.querySelector("img")).toBeNull();
      expect(container.querySelector("iframe")).toBeNull();
      expect(alertSpy).not.toHaveBeenCalled();
    });

    it("shows a javascript link as plain text without a link element", () => {
      const { container } = renderPreview("[Click](javascript:window.alert(1))");
      expect(container.querySelector("a")).toBeNull();
      expect(container.querySelector("a[href^=javascript]")).toBeNull();
      expect(screen.getByText("Click")).toBeInTheDocument();
    });

    it("shows a data link as plain text without a link element", () => {
      const { container } = renderPreview("[Frame](data:text/html,<script>alert(1)</script>)");
      expect(container.querySelector("a")).toBeNull();
      expect(screen.getByText("Frame")).toBeInTheDocument();
    });

    it("replaces an image with its alt text and never requests it", () => {
      const { container } = renderPreview("![Holiday photo](https://example.test/a.png)");
      expect(container.querySelector("img")).toBeNull();
      expect(screen.getByTestId("note-blocked-image")).toHaveTextContent(
        "Image not shown: Holiday photo",
      );
    });
  });
});
