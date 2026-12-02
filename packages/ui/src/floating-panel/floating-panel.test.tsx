// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FloatingPanel } from "./floating-panel.js";

describe("FloatingPanel", () => {
  it("renders a named region that is not modal", () => {
    render(
      <FloatingPanel placement="corner" labelledBy="panel-title" testId="panel">
        <h2 id="panel-title">Uploads</h2>
        <button type="button">Minimize</button>
      </FloatingPanel>,
    );

    const region = screen.getByRole("region", { name: "Uploads" });
    expect(region).toHaveAttribute("data-testid", "panel");
    expect(region).not.toHaveAttribute("aria-modal");
  });

  it("does not move focus when it opens", () => {
    render(
      <main>
        <button type="button">Upload</button>
        <FloatingPanel placement="corner" labelledBy="panel-title">
          <h2 id="panel-title">Uploads</h2>
        </FloatingPanel>
      </main>,
    );

    expect(document.activeElement).toBe(document.body);
  });

  it("hands focus to the main landmark when it unmounts with focus inside", () => {
    const { rerender } = render(
      <main tabIndex={-1} data-testid="main">
        <FloatingPanel placement="corner" labelledBy="panel-title">
          <button type="button">Minimize</button>
        </FloatingPanel>
      </main>,
    );
    screen.getByRole("button", { name: "Minimize" }).focus();

    rerender(<main tabIndex={-1} data-testid="main" />);

    expect(document.activeElement).toBe(screen.getByTestId("main"));
  });

  it("calls onEscape when Escape is pressed inside the panel", () => {
    const onEscape = vi.fn();
    render(
      <FloatingPanel placement="sheet" labelledBy="panel-title" onEscape={onEscape}>
        <h2 id="panel-title">Uploads</h2>
        <button type="button">Minimize</button>
      </FloatingPanel>,
    );

    fireEvent.keyDown(screen.getByRole("button", { name: "Minimize" }), { key: "Escape" });

    expect(onEscape).toHaveBeenCalledTimes(1);
  });

  it("ignores other keys", () => {
    const onEscape = vi.fn();
    render(
      <FloatingPanel placement="sheet" labelledBy="panel-title" onEscape={onEscape}>
        <h2 id="panel-title">Uploads</h2>
      </FloatingPanel>,
    );

    fireEvent.keyDown(screen.getByRole("region"), { key: "Enter" });

    expect(onEscape).not.toHaveBeenCalled();
  });

  it("moves focus to the main landmark when it unmounts while focus is inside", () => {
    const { rerender } = render(
      <main tabIndex={-1} data-testid="main">
        <FloatingPanel placement="corner" labelledBy="panel-title">
          <h2 id="panel-title">Uploads</h2>
          <button type="button">Close</button>
        </FloatingPanel>
      </main>,
    );
    screen.getByRole("button", { name: "Close" }).focus();

    rerender(<main tabIndex={-1} data-testid="main" />);

    expect(document.activeElement).toBe(screen.getByTestId("main"));
  });

  it("is open by default", () => {
    render(
      <FloatingPanel placement="corner" labelledBy="panel-title">
        <h2 id="panel-title">Uploads</h2>
      </FloatingPanel>,
    );

    expect(screen.getByRole("region", { name: "Uploads" })).toHaveAttribute("data-state", "open");
  });

  it("enters from the bottom right corner for a corner panel and the bottom centre for a sheet", () => {
    const { rerender } = render(
      <FloatingPanel placement="corner" labelledBy="panel-title">
        <h2 id="panel-title">Uploads</h2>
      </FloatingPanel>,
    );
    expect(screen.getByRole("region", { name: "Uploads" })).toHaveStyle({
      transformOrigin: "bottom right",
    });

    rerender(
      <FloatingPanel placement="sheet" labelledBy="panel-title">
        <h2 id="panel-title">Uploads</h2>
      </FloatingPanel>,
    );

    expect(screen.getByRole("region", { name: "Uploads" })).toHaveStyle({
      transformOrigin: "bottom center",
    });
  });

  it("unmounts at once when it closes and exit motion is instant", () => {
    const { rerender } = render(
      <FloatingPanel placement="corner" labelledBy="panel-title">
        <h2 id="panel-title">Uploads</h2>
      </FloatingPanel>,
    );

    rerender(
      <FloatingPanel placement="corner" labelledBy="panel-title" open={false}>
        <h2 id="panel-title">Uploads</h2>
      </FloatingPanel>,
    );

    expect(screen.queryByRole("region", { name: "Uploads" })).not.toBeInTheDocument();
  });

  describe("with a visible exit", () => {
    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    });

    const stubExitDuration = (duration: string) => {
      const realComputedStyle = window.getComputedStyle.bind(window);
      vi.stubGlobal(
        "getComputedStyle",
        (element: Element) =>
          new Proxy(realComputedStyle(element), {
            get: (style, property) => {
              if (property === "transitionDuration") {
                return duration;
              }
              const value: unknown = Reflect.get(style, property, style);
              return typeof value === "function" ? value.bind(style) : value;
            },
          }),
      );
    };

    it("keeps its content while it closes, then unmounts after the exit", () => {
      vi.useFakeTimers();
      stubExitDuration("0.2s");
      const { rerender } = render(
        <FloatingPanel placement="corner" labelledBy="panel-title">
          <h2 id="panel-title">Uploads</h2>
        </FloatingPanel>,
      );

      rerender(
        <FloatingPanel placement="corner" labelledBy="panel-title" open={false}>
          <h2 id="panel-title">Uploads</h2>
        </FloatingPanel>,
      );

      const closing = screen.getByRole("region", { name: "Uploads" });
      expect(closing).toHaveAttribute("data-state", "closed");

      act(() => {
        vi.advanceTimersByTime(300);
      });

      expect(screen.queryByRole("region", { name: "Uploads" })).not.toBeInTheDocument();
    });

    it("hands focus to the main landmark as soon as it starts to close with focus inside", () => {
      vi.useFakeTimers();
      stubExitDuration("0.2s");
      const { rerender } = render(
        <main tabIndex={-1} data-testid="main">
          <FloatingPanel placement="corner" labelledBy="panel-title">
            <h2 id="panel-title">Uploads</h2>
            <button type="button">Minimize</button>
          </FloatingPanel>
        </main>,
      );
      screen.getByRole("button", { name: "Minimize" }).focus();

      rerender(
        <main tabIndex={-1} data-testid="main">
          <FloatingPanel placement="corner" labelledBy="panel-title" open={false}>
            <h2 id="panel-title">Uploads</h2>
            <button type="button">Minimize</button>
          </FloatingPanel>
        </main>,
      );

      expect(document.activeElement).toBe(screen.getByTestId("main"));
    });

    it("stays open when it is opened again before the exit ends", () => {
      vi.useFakeTimers();
      stubExitDuration("0.2s");
      const { rerender } = render(
        <FloatingPanel placement="corner" labelledBy="panel-title">
          <h2 id="panel-title">Uploads</h2>
        </FloatingPanel>,
      );
      rerender(
        <FloatingPanel placement="corner" labelledBy="panel-title" open={false}>
          <h2 id="panel-title">Uploads</h2>
        </FloatingPanel>,
      );

      rerender(
        <FloatingPanel placement="corner" labelledBy="panel-title">
          <h2 id="panel-title">Uploads</h2>
        </FloatingPanel>,
      );
      act(() => {
        vi.advanceTimersByTime(300);
      });

      expect(screen.getByRole("region", { name: "Uploads" })).toHaveAttribute("data-state", "open");
    });
  });
});
