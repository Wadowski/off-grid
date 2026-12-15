// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "./dialog.js";

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

const spyOnExitDuration = (transitionDuration: string): void => {
  const realComputedStyle = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((element: Element) =>
    element instanceof HTMLDialogElement
      ? ({ transitionDuration } as CSSStyleDeclaration)
      : realComputedStyle(element),
  );
};

const dialogElementOf = (): HTMLDialogElement => {
  const element = screen.getByTestId("dialog");
  if (!(element instanceof HTMLDialogElement)) {
    throw new Error("expected the dialog element");
  }
  return element;
};

const dispatchTransitionEnd = (target: EventTarget, propertyName: string): void => {
  const event = new Event("transitionend", { bubbles: true });
  Object.defineProperty(event, "propertyName", { value: propertyName });
  target.dispatchEvent(event);
};

const stubPointerEvent = (): void => {
  class PointerEventStub extends MouseEvent {
    readonly pointerId: number;

    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 1;
    }
  }
  vi.stubGlobal("PointerEvent", PointerEventStub);
  HTMLElement.prototype.setPointerCapture = () => undefined;
};

const stubViewport = (narrow: boolean): void => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: narrow,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
};

const renderSheet = (onClose: () => void) =>
  render(
    <Dialog labelledBy="title" onClose={onClose} placement="sheet" testId="dialog">
      <h2 id="title">Invite</h2>
    </Dialog>,
  );

const sheetHeightOf = (element: HTMLDialogElement, height: number): void => {
  Object.defineProperty(element, "offsetHeight", { value: height, configurable: true });
};

const dragHandleOf = (): HTMLElement => screen.getByTestId("dialog-sheet-handle");

const dragDown = (fromY: number, toY: number): void => {
  fireEvent.pointerDown(dragHandleOf(), { clientY: fromY, pointerId: 1 });
  fireEvent.pointerMove(dragHandleOf(), { clientY: toY, pointerId: 1 });
  fireEvent.pointerUp(dragHandleOf(), { clientY: toY, pointerId: 1 });
};

describe("Dialog", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
  });

  it("waits for the panel fade before calling onClose when the exit has a duration", () => {
    spyOnExitDuration("0.3s");
    const onClose = vi.fn();
    render(
      <Dialog labelledBy="title" onClose={onClose} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    const element = dialogElementOf();
    element.close();

    expect(element).not.toHaveAttribute("open");
    expect(onClose).not.toHaveBeenCalled();

    dispatchTransitionEnd(element, "opacity");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("ignores transition ends of other properties and of descendants", () => {
    spyOnExitDuration("0.3s");
    const onClose = vi.fn();
    render(
      <Dialog labelledBy="title" onClose={onClose} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );
    const element = dialogElementOf();
    element.close();

    dispatchTransitionEnd(element, "transform");
    dispatchTransitionEnd(screen.getByRole("heading", { name: "Invite" }), "opacity");
    expect(onClose).not.toHaveBeenCalled();

    dispatchTransitionEnd(element, "opacity");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose once after the fallback timer when the fade never ends", () => {
    vi.useFakeTimers();
    spyOnExitDuration("0.3s");
    const onClose = vi.fn();
    render(
      <Dialog labelledBy="title" onClose={onClose} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );
    dialogElementOf().close();

    vi.advanceTimersByTime(299);
    expect(onClose).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1000);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose at once when the exit duration is the reduced-motion instant", () => {
    spyOnExitDuration("0.00001s");
    const onClose = vi.fn();
    render(
      <Dialog labelledBy="title" onClose={onClose} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    dialogElementOf().close();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not call onClose after unmounting during the exit", () => {
    vi.useFakeTimers();
    spyOnExitDuration("0.3s");
    const onClose = vi.fn();
    const { unmount } = render(
      <Dialog labelledBy="title" onClose={onClose} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );
    const element = dialogElementOf();
    element.close();

    unmount();
    dispatchTransitionEnd(element, "opacity");
    vi.advanceTimersByTime(1000);

    expect(onClose).not.toHaveBeenCalled();
  });

  it("opens as a modal as soon as it is shown", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    expect(screen.getByTestId("dialog")).toHaveAttribute("open");
  });

  it("names itself with the element it is labelled by", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()}>
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    expect(screen.getByRole("dialog", { name: "Invite" })).toBeInTheDocument();
  });

  it("renders the glossy backdrop without any prop", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    expect(screen.getByTestId("dialog")).toHaveClass("og-dialog-glossy");
  });

  it("keeps a caller className next to the glossy backdrop", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} className="wide" testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    expect(screen.getByTestId("dialog")).toHaveClass("og-dialog-glossy", "wide");
  });

  it("calls onClose when the dialog closes", () => {
    const onClose = vi.fn();
    render(
      <Dialog labelledBy="title" onClose={onClose} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    const element = screen.getByTestId("dialog");
    if (!(element instanceof HTMLDialogElement)) {
      throw new Error("expected the dialog element");
    }
    element.close();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close the dialog around it when a dialog inside it closes", () => {
    spyOnExitDuration("0.00001s");
    const outerClose = vi.fn();
    const innerClose = vi.fn();
    render(
      <Dialog labelledBy="outer-title" onClose={outerClose} testId="outer-dialog">
        <h2 id="outer-title">Event</h2>
        <Dialog labelledBy="inner-title" onClose={innerClose} testId="inner-dialog">
          <h2 id="inner-title">Picker</h2>
        </Dialog>
      </Dialog>,
    );

    const inner = screen.getByTestId("inner-dialog");
    if (!(inner instanceof HTMLDialogElement)) {
      throw new Error("expected the inner dialog element");
    }
    inner.close();

    expect(innerClose).toHaveBeenCalledTimes(1);
    expect(outerClose).not.toHaveBeenCalled();
  });

  it("lets its owner close it through the dialog ref", () => {
    const onClose = vi.fn();
    const Owner = () => {
      const dialogRef = useRef<HTMLDialogElement>(null);
      return (
        <Dialog labelledBy="title" onClose={onClose} dialogRef={dialogRef} testId="dialog">
          <h2 id="title">Invite</h2>
          <button type="button" onClick={() => dialogRef.current?.close()}>
            Close
          </button>
        </Dialog>
      );
    };
    render(<Owner />);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.getByTestId("dialog")).not.toHaveAttribute("open");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on a press and release on the backdrop, and not on a click inside", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    fireEvent.pointerDown(screen.getByRole("heading", { name: "Invite" }));
    fireEvent.click(screen.getByTestId("dialog"));
    expect(screen.getByTestId("dialog")).toHaveAttribute("open");

    fireEvent.pointerDown(screen.getByTestId("dialog"));
    fireEvent.click(screen.getByTestId("dialog"));
    expect(screen.getByTestId("dialog")).not.toHaveAttribute("open");
  });

  it("does not close on a backdrop click when dismissOnBackdropClick is false", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} dismissOnBackdropClick={false} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    fireEvent.pointerDown(screen.getByTestId("dialog"));
    fireEvent.click(screen.getByTestId("dialog"));

    expect(screen.getByTestId("dialog")).toHaveAttribute("open");
  });

  it("does not close when a press that started inside ends on the backdrop", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    fireEvent.pointerDown(screen.getByRole("heading", { name: "Invite" }));
    fireEvent.click(screen.getByTestId("dialog"));

    expect(screen.getByTestId("dialog")).toHaveAttribute("open");
  });

  it("keeps the dialog open when a cancel listener prevents the close on a backdrop click", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );
    dialogElementOf().addEventListener("cancel", (event) => event.preventDefault());

    fireEvent.pointerDown(screen.getByTestId("dialog"));
    fireEvent.click(screen.getByTestId("dialog"));

    expect(screen.getByTestId("dialog")).toHaveAttribute("open");
  });

  it("calls onDismissRequest instead of closing on a backdrop click", () => {
    const onDismissRequest = vi.fn();
    render(
      <Dialog
        labelledBy="title"
        onClose={vi.fn()}
        onDismissRequest={onDismissRequest}
        testId="dialog"
      >
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    fireEvent.pointerDown(screen.getByTestId("dialog"));
    fireEvent.click(screen.getByTestId("dialog"));

    expect(onDismissRequest).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("dialog")).toHaveAttribute("open");
  });

  it("calls onDismissRequest and keeps the dialog open on a cancel event", () => {
    const onDismissRequest = vi.fn();
    render(
      <Dialog
        labelledBy="title"
        onClose={vi.fn()}
        onDismissRequest={onDismissRequest}
        testId="dialog"
      >
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    const notPrevented = dialogElementOf().dispatchEvent(new Event("cancel", { cancelable: true }));

    expect(notPrevented).toBe(false);
    expect(onDismissRequest).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("dialog")).toHaveAttribute("open");
  });

  it("calls onDismissRequest instead of closing when a sheet is dragged away", () => {
    const onDismissRequest = vi.fn();
    const onClose = vi.fn();
    stubViewport(true);
    stubPointerEvent();
    render(
      <Dialog
        labelledBy="title"
        onClose={onClose}
        onDismissRequest={onDismissRequest}
        placement="sheet"
        testId="dialog"
      >
        <h2 id="title">Invite</h2>
      </Dialog>,
    );
    sheetHeightOf(dialogElementOf(), 400);

    dragDown(0, 300);

    expect(onDismissRequest).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByTestId("dialog")).toHaveAttribute("open");
  });

  it("adds the sheet class and a drag handle only for a sheet placement", () => {
    renderSheet(vi.fn());

    expect(screen.getByTestId("dialog")).toHaveClass("og-dialog-glossy", "og-dialog-sheet");
    expect(dragHandleOf()).toBeInTheDocument();
  });

  it("fills the viewport height only for a full-height sheet", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} placement="sheet" fullHeight testId="dialog">
        <h2 id="title">Search</h2>
      </Dialog>,
    );

    expect(screen.getByTestId("dialog")).toHaveClass("og-dialog-sheet", "og-dialog-sheet-full");
  });

  it("keeps the default sheet at its content height", () => {
    renderSheet(vi.fn());

    expect(screen.getByTestId("dialog")).not.toHaveClass("og-dialog-sheet-full");
  });

  it("ignores the full-height option on a centred dialog", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} fullHeight testId="dialog">
        <h2 id="title">Search</h2>
      </Dialog>,
    );

    expect(screen.getByTestId("dialog")).not.toHaveClass("og-dialog-sheet-full");
  });

  it("stays a centred dialog with no handle by default", () => {
    render(
      <Dialog labelledBy="title" onClose={vi.fn()} testId="dialog">
        <h2 id="title">Invite</h2>
      </Dialog>,
    );

    expect(screen.getByTestId("dialog")).not.toHaveClass("og-dialog-sheet");
    expect(screen.queryByTestId("dialog-sheet-handle")).not.toBeInTheDocument();
  });

  it("hides the drag handle from assistive technology and keeps it out of the tab order", () => {
    renderSheet(vi.fn());

    expect(dragHandleOf()).toHaveAttribute("aria-hidden", "true");
    expect(dragHandleOf()).not.toHaveAttribute("tabindex");
  });

  it("closes a sheet dragged past the threshold", () => {
    stubPointerEvent();
    stubViewport(true);
    const onClose = vi.fn();
    renderSheet(onClose);
    sheetHeightOf(dialogElementOf(), 400);

    dragDown(100, 300);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("snaps a short drag back and keeps the sheet open", () => {
    stubPointerEvent();
    stubViewport(true);
    const onClose = vi.fn();
    renderSheet(onClose);
    const element = dialogElementOf();
    sheetHeightOf(element, 400);

    dragDown(100, 120);

    expect(onClose).not.toHaveBeenCalled();
    expect(element.style.transform).toBe("");
    expect(element).toHaveAttribute("open");
  });

  it("does not drag a sheet on a wide viewport", () => {
    stubPointerEvent();
    stubViewport(false);
    const onClose = vi.fn();
    renderSheet(onClose);
    const element = dialogElementOf();
    sheetHeightOf(element, 400);

    dragDown(100, 300);

    expect(onClose).not.toHaveBeenCalled();
    expect(element.style.transform).toBe("");
  });

  it("keeps a sheet open when a cancel listener prevents the drag close", () => {
    stubPointerEvent();
    stubViewport(true);
    const onClose = vi.fn();
    renderSheet(onClose);
    const element = dialogElementOf();
    sheetHeightOf(element, 400);
    element.addEventListener("cancel", (event) => event.preventDefault());

    dragDown(100, 300);

    expect(onClose).not.toHaveBeenCalled();
    expect(element.style.transform).toBe("");
    expect(element).toHaveAttribute("open");
  });

  it("finishes a sheet exit on its transform, not on its opacity", () => {
    spyOnExitDuration("0.3s");
    const onClose = vi.fn();
    renderSheet(onClose);
    const element = dialogElementOf();
    element.close();

    dispatchTransitionEnd(element, "opacity");
    expect(onClose).not.toHaveBeenCalled();

    dispatchTransitionEnd(element, "transform");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
