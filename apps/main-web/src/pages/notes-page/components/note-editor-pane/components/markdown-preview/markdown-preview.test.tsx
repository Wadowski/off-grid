// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MarkdownPreview } from "./markdown-preview.js";

const renderPreview = (content: string) => render(<MarkdownPreview content={content} />);

const renderTodoPreview = (content: string, enabled: boolean, onToggle = vi.fn()) =>
  render(<MarkdownPreview content={content} todo={{ enabled, onToggle }} />);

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

  it("reports a tick on an enabled checkbox with the server index of its item", () => {
    const onToggle = vi.fn();
    renderTodoPreview("- [ ] Passport\n- [x] Charger", true, onToggle);

    fireEvent.click(screen.getByRole("checkbox", { name: "Passport" }));

    expect(onToggle).toHaveBeenCalledWith(0, true);
  });

  it("counts only the checklist items outside code when it reports the index", () => {
    const onToggle = vi.fn();
    renderTodoPreview("- [ ] First\n\n```\n- [ ] Not a task\n```\n\n- [x] Second", true, onToggle);

    fireEvent.click(screen.getByRole("checkbox", { name: "Second" }));

    expect(onToggle).toHaveBeenCalledWith(1, false);
  });

  it("disables every checkbox when ticking is not allowed and reports nothing", () => {
    const onToggle = vi.fn();
    renderTodoPreview("- [ ] Passport", false, onToggle);

    const box = screen.getByRole("checkbox", { name: "Passport" });
    expect(box).toBeDisabled();
    fireEvent.click(box);
    expect(onToggle).not.toHaveBeenCalled();
  });

  it("keeps the checkboxes disabled when no toggle is given", () => {
    renderPreview("- [ ] Passport");

    expect(screen.getByRole("checkbox", { name: "Passport" })).toBeDisabled();
  });

  it("disables a task inside a blockquote, which the server does not count", () => {
    renderTodoPreview("> - [ ] Quoted", true);

    expect(screen.getByRole("checkbox", { name: "Quoted" })).toBeDisabled();
  });

  it("shows a mention of a person who can see the note as a name chip", () => {
    render(<MarkdownPreview content="@Ben please buy the pasta" mentionNames={["Ben"]} />);

    expect(screen.getByTestId("mention-chip")).toHaveTextContent("@Ben");
  });

  it("leaves a name that is not in the audience as plain text", () => {
    render(<MarkdownPreview content="@Cara please buy the pasta" mentionNames={["Ben"]} />);

    expect(screen.queryByTestId("mention-chip")).not.toBeInTheDocument();
    expect(screen.getByTestId("markdown-preview")).toHaveTextContent("@Cara please buy the pasta");
  });

  it("leaves an ambiguous name as plain text", () => {
    render(<MarkdownPreview content="@Ben please" mentionNames={["Ben", "ben"]} />);

    expect(screen.queryByTestId("mention-chip")).not.toBeInTheDocument();
  });

  it("does not make a chip inside inline code or a code block", () => {
    const { container } = render(
      <MarkdownPreview content={"`@Ben` and\n\n```\n@Ben\n```"} mentionNames={["Ben"]} />,
    );

    expect(screen.queryByTestId("mention-chip")).not.toBeInTheDocument();
    expect(container.querySelector("code")).toHaveTextContent("@Ben");
  });

  it("never builds markup from a display name", () => {
    const hostile = '<img src=x onerror="window.hacked = true">';
    const { container } = render(
      <MarkdownPreview content="@Ben please" mentionNames={[hostile]} />,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(screen.queryByTestId("mention-chip")).not.toBeInTheDocument();
  });

  it("shows a name with an ampersand as a chip with its text", () => {
    render(<MarkdownPreview content="@Tom & Jerry" mentionNames={["Tom & Jerry"]} />);

    expect(screen.getByTestId("mention-chip")).toHaveTextContent("@Tom & Jerry");
  });

  it("does not make a chip when no names are given", () => {
    render(<MarkdownPreview content="@Ben please buy the pasta" />);

    expect(screen.queryByTestId("mention-chip")).not.toBeInTheDocument();
  });
});
