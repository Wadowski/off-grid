// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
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
    ...overrides,
  }) as unknown as NoteListItem;

const renderCard = (item: NoteListItem, phone = false) => {
  render(
    <MemoryRouter>
      <TodoNoteCard
        item={item}
        label={null}
        to={`/notes/todo/all/${item.id}`}
        phone={phone}
      />
    </MemoryRouter>,
  );
};

describe("TodoNoteCard", () => {
  afterEach(cleanup);

  it("links the title to the note and shows the checklist progress", () => {
    renderCard(card());

    expect(screen.getByTestId("todo-note-title")).toHaveAttribute(
      "href",
      "/notes/todo/all/note-1",
    );
    expect(screen.getByTestId("todo-note-progress")).toHaveTextContent("1 of 5 items done");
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
