// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FileLink, FileLinksState } from "../../../../files/types.js";
import { FileLinks } from "./file-links.js";

const eventLink = (id: string, eventId: string, title: string) =>
  ({ id, end: { type: "calendar-event", id: eventId, title } }) as unknown as FileLink;

const fileLink = (id: string, title: string) =>
  ({ id, end: { type: "file", id: `${id}-end`, title, isFolder: false } }) as unknown as FileLink;

const linksState = (overrides: Partial<FileLinksState>): FileLinksState => ({
  links: [],
  status: "ready",
  errorTextId: null,
  refresh: vi.fn(() => Promise.resolve()),
  refreshQuietly: vi.fn(() => Promise.resolve()),
  ...overrides,
});

describe("FileLinks", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the empty message when the file has no links", () => {
    render(<FileLinks links={linksState({})} variant="compact" onOpenEvent={vi.fn()} />);

    expect(screen.getByTestId("file-links-empty")).toHaveTextContent("No linked items yet");
  });

  it("shows a skeleton while the links load", () => {
    render(
      <FileLinks
        links={linksState({ status: "loading" })}
        variant="compact"
        onOpenEvent={vi.fn()}
      />,
    );

    expect(screen.queryByTestId("file-links")).toBeNull();
    expect(screen.getByTestId("file-links-skeleton")).toBeInTheDocument();
  });

  it("shows the failure message and retries when asked", () => {
    const refresh = vi.fn(() => Promise.resolve());
    render(
      <FileLinks
        links={linksState({ status: "failed", refresh })}
        variant="full"
        onOpenEvent={vi.fn()}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("The links could not be loaded.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("lists the linked events and files in named groups", () => {
    render(
      <FileLinks
        links={linksState({
          links: [eventLink("l1", "e1", "Dentist"), fileLink("l2", "Plan.pdf")],
        })}
        variant="full"
        onOpenEvent={vi.fn()}
      />,
    );

    expect(screen.getByTestId("file-links")).toHaveAccessibleName("Links");
    expect(screen.getByRole("list", { name: "Event" })).toHaveTextContent("Dentist");
    expect(screen.getByRole("list", { name: "File" })).toHaveTextContent("Plan.pdf");
  });

  it("opens the event when its row is activated, and leaves file rows without an action", () => {
    const openEvent = vi.fn();
    render(
      <FileLinks
        links={linksState({
          links: [eventLink("l1", "e1", "Dentist"), fileLink("l2", "Plan.pdf")],
        })}
        variant="compact"
        onOpenEvent={openEvent}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Dentist, Event" }));

    expect(openEvent).toHaveBeenCalledWith("e1");
    expect(screen.queryByRole("button", { name: "Plan.pdf, File" })).toBeNull();
  });
});
