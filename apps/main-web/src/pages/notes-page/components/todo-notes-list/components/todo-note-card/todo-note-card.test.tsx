// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NoteListItem } from "../../../../../../notes/types.js";
import { TodoNoteCard } from "./todo-note-card.js";

const card = (overrides: Partial<NoteListItem> = {}): NoteListItem =>
  ({
    id: "note-1",
    title: "Packing",
    excerpt: "",
    tags: [],
    shared: false,
    pinned: false,
    updatedAt: "2026-10-26T12:00:00Z",
    openTodoCount: 4,
    totalTodoCount: 5,
    todoDueOn: null,
    ...overrides,
  }) as unknown as NoteListItem;

const renderCard = (item: NoteListItem, phone = false, onMarkDone = vi.fn()) => {
  render(
    <MemoryRouter>
      <TodoNoteCard
        item={item}
        label={null}
        to={`/notes/todo/all/${item.id}`}
        phone={phone}
        onMarkDone={onMarkDone}
      />
    </MemoryRouter>,
  );
  return { onMarkDone };
};

describe("TodoNoteCard", () => {
  afterEach(cleanup);

  it("links the title to the note and shows the checklist progress", () => {
    renderCard(card());

    expect(screen.getByTestId("todo-note-title")).toHaveAttribute("href", "/notes/todo/all/note-1");
    expect(screen.getByTestId("todo-note-progress")).toHaveTextContent("1 of 5 items done");
  });

  it("says there is no end date when the to-do has none", () => {
    renderCard(card());

    expect(screen.getByTestId("todo-note-due")).toHaveTextContent("No end date");
  });

  it("shows an end date that has passed as overdue, with the day in text", () => {
    renderCard(card({ todoDueOn: "2000-01-01" }));

    expect(screen.getByTestId("todo-note-due")).toHaveTextContent(/Overdue, (1 Jan|Jan 1)/);
  });

  it("shows a later end date as due on that day", () => {
    renderCard(card({ todoDueOn: "2999-12-31" }));

    expect(screen.getByTestId("todo-note-due")).toHaveTextContent(/Due (31 Dec|Dec 31)/);
  });

  it("marks the to-do done with one click on Mark done", () => {
    const { onMarkDone } = renderCard(card());

    screen.getByTestId("todo-note-done").click();

    expect(onMarkDone).toHaveBeenCalledTimes(1);
  });

  it("shows no checklist items and no tick control", () => {
    renderCard(card());

    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByTestId("todo-item")).toBeNull();
    expect(screen.queryByTestId("todo-note-more")).toBeNull();
  });

  it("replaces the progress bar with the progress pill on phones", () => {
    renderCard(card(), true);

    expect(screen.queryByTestId("todo-note-progress")).toBeNull();
    expect(screen.getByTestId("todo-note-card")).toBeVisible();
  });
});
