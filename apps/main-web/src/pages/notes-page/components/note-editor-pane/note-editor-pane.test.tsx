// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../../../api/web-api-client.js";
import { ToastProvider } from "../../../../toasts/toast-provider.js";
import { NoteEditorPane } from "./note-editor-pane.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webNotesClient: {
    getNote: vi.fn(),
    updateNote: vi.fn(),
    createNote: vi.fn(),
    listNoteShares: vi.fn(),
    toggleNoteTodo: vi.fn(),
  },
  webRelationsClient: { listCrossEntityLinks: vi.fn(async () => []) },
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useOutletContext: () => ({
      rail: { owners: {} },
      families: [],
      openNewFolder: () => undefined,
    }),
  };
});

const noteOf = (overrides: Record<string, unknown> = {}) => ({
  id: "note-1",
  scope: "personal",
  ownerUserId: "user-1",
  familyId: null,
  folderId: null,
  title: "Gift ideas",
  content: "Wooden spoon",
  color: null,
  pinned: false,
  archived: false,
  deletedAt: null,
  version: 3,
  tags: ["home"],
  openTodoCount: 0,
  totalTodoCount: 0,
  access: "edit",
  createdAt: "2026-11-02T10:00:00.000Z",
  updatedAt: "2026-11-02T10:00:00.000Z",
  ...overrides,
});

const renderPane = (routerState: unknown = null) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: "/notes/personal/all/note-1", state: routerState }]}>
      <ToastProvider placement="bottom-start">
        <NoteEditorPane
          selection={{ owner: "personal", folder: "all", noteId: "note-1", tags: [] }}
        />
      </ToastProvider>
    </MemoryRouter>,
  );

const openRaw = async () => {
  const toggle = await screen.findByTestId("segmented-option-raw");
  fireEvent.click(toggle);
  return screen.findByTestId("note-raw-editor");
};

describe("NoteEditorPane", () => {
  beforeEach(() => {
    vi.mocked(webNotesClient.getNote).mockReset();
    vi.mocked(webNotesClient.updateNote).mockReset();
    vi.mocked(webNotesClient.createNote).mockReset();
    vi.mocked(webNotesClient.listNoteShares).mockReset();
    vi.mocked(webNotesClient.listNoteShares).mockResolvedValue({ shares: [] } as never);
    vi.mocked(webNotesClient.toggleNoteTodo).mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("ticks a checklist item in Preview, shows it checked and saves the tick alone", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(
      noteOf({ content: "- [ ] Passport" }) as never,
    );
    vi.mocked(webNotesClient.toggleNoteTodo).mockResolvedValue(
      noteOf({ content: "- [x] Passport", version: 4 }) as never,
    );
    renderPane();

    fireEvent.click(await screen.findByRole("checkbox", { name: "Passport" }));

    await waitFor(() =>
      expect(webNotesClient.toggleNoteTodo).toHaveBeenCalledWith(
        "note-1",
        0,
        { checked: true, expectedVersion: 3 },
        undefined,
      ),
    );
    await waitFor(() => expect(screen.getByRole("checkbox", { name: "Passport" })).toBeChecked());
    expect(webNotesClient.updateNote).not.toHaveBeenCalled();
  });

  it("opens a just-created note in Raw with an editable textarea", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf({ content: "" }) as never);
    renderPane({ openInEditMode: true });

    const raw = (await screen.findByTestId("note-raw-editor")) as HTMLTextAreaElement;
    expect(raw.readOnly).toBe(false);
    expect(screen.queryByTestId("markdown-preview")).toBeNull();
  });

  it("focuses the textarea of a just-created note once, without scrolling", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf({ content: "" }) as never);
    const focusSpy = vi.spyOn(HTMLTextAreaElement.prototype, "focus");
    renderPane({ openInEditMode: true });

    const raw = await screen.findByTestId("note-raw-editor");
    await waitFor(() => expect(raw).toHaveFocus());
    expect(focusSpy).toHaveBeenCalledTimes(1);
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("does not focus the textarea again when the mode is toggled in a just-created note", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf() as never);
    const focusSpy = vi.spyOn(HTMLTextAreaElement.prototype, "focus");
    renderPane({ openInEditMode: true });
    await screen.findByTestId("note-raw-editor");
    await waitFor(() => expect(focusSpy).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByTestId("segmented-option-preview"));
    await screen.findByTestId("markdown-preview");
    fireEvent.click(screen.getByTestId("segmented-option-raw"));
    await screen.findByTestId("note-raw-editor");

    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it("opens an existing note in Preview without focusing anything", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf() as never);
    const focusSpy = vi.spyOn(HTMLTextAreaElement.prototype, "focus");
    renderPane();

    expect(await screen.findByTestId("markdown-preview")).toBeInTheDocument();
    expect(screen.queryByTestId("note-raw-editor")).toBeNull();
    expect(focusSpy).not.toHaveBeenCalled();
  });

  it("opens the note actions menu with pin and move for an editable note", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf() as never);
    renderPane();

    fireEvent.click(await screen.findByTestId("note-editor-actions-trigger"));

    expect(await screen.findByTestId("note-action-pin")).toBeInTheDocument();
    expect(screen.getByTestId("note-action-trash")).toBeInTheDocument();
  });

  it("hides the note actions menu for a note shared for viewing", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf({ access: "view" }) as never);
    renderPane();

    await screen.findByTestId("note-editor-body");
    expect(screen.queryByTestId("note-editor-actions-trigger")).toBeNull();
  });

  it("disables the checkboxes of a note shared for viewing", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(
      noteOf({ content: "- [ ] Passport", access: "view" }) as never,
    );
    renderPane();

    expect(await screen.findByRole("checkbox", { name: "Passport" })).toBeDisabled();
    expect(webNotesClient.toggleNoteTodo).not.toHaveBeenCalled();
  });

  it("shows the conflict notice when a tick is based on an old version", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(
      noteOf({ content: "- [ ] Passport" }) as never,
    );
    vi.mocked(webNotesClient.toggleNoteTodo).mockRejectedValue(
      new ApiError(409, "VERSION_CONFLICT", "conflict", { currentVersion: 4 }),
    );
    vi.mocked(webNotesClient.getNote).mockResolvedValueOnce(
      noteOf({ content: "- [ ] Passport\n- [ ] Charger", version: 4 }) as never,
    );
    renderPane();

    fireEvent.click(await screen.findByRole("checkbox", { name: "Passport" }));

    expect(
      await screen.findByTestId("note-conflict-notice", undefined, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Passport" })).not.toBeChecked();
  });

  it("shows the conflict notice when a save is based on an old version", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf() as never);
    vi.mocked(webNotesClient.updateNote).mockRejectedValue(
      new ApiError(409, "VERSION_CONFLICT", "conflict", { currentVersion: 4 }),
    );
    renderPane();
    const raw = await openRaw();
    fireEvent.change(raw, { target: { value: "Local text" } });
    const notice = await screen.findByTestId("note-conflict-notice", undefined, { timeout: 3000 });
    expect(notice).toHaveAttribute("role", "alert");
    expect(notice).not.toHaveTextContent("Wooden spoon");
    expect(notice).not.toHaveTextContent("Gift ideas");
  });

  it("reload replaces the local text with the saved version", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValueOnce(noteOf() as never);
    vi.mocked(webNotesClient.updateNote).mockRejectedValue(
      new ApiError(409, "VERSION_CONFLICT", "conflict"),
    );
    renderPane();
    const raw = await openRaw();
    fireEvent.change(raw, { target: { value: "Local text" } });
    await screen.findByTestId("note-conflict-notice", undefined, { timeout: 3000 });
    vi.mocked(webNotesClient.getNote).mockResolvedValueOnce(
      noteOf({ content: "Wooden spoon and a scarf", version: 4 }) as never,
    );
    fireEvent.click(screen.getByTestId("conflict-reload"));
    await waitFor(() =>
      expect(screen.getByTestId("note-raw-editor")).toHaveValue("Wooden spoon and a scarf"),
    );
    expect(screen.queryByTestId("note-conflict-notice")).toBeNull();
  });

  it("keep mine as a copy creates a note with the local text", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf() as never);
    vi.mocked(webNotesClient.updateNote).mockRejectedValue(
      new ApiError(409, "VERSION_CONFLICT", "conflict"),
    );
    vi.mocked(webNotesClient.createNote).mockResolvedValue({ id: "copy-1" } as never);
    renderPane();
    const raw = await openRaw();
    fireEvent.change(raw, { target: { value: "Local text" } });
    await screen.findByTestId("note-conflict-notice", undefined, { timeout: 3000 });
    fireEvent.click(screen.getByTestId("conflict-keep-copy"));
    await waitFor(() =>
      expect(webNotesClient.createNote).toHaveBeenCalledWith(
        { scope: "personal", folderId: null, title: "Copy of Gift ideas", content: "Local text" },
        undefined,
      ),
    );
  });

  it("shows a skeleton while loading and a retry when the note cannot be loaded", async () => {
    vi.mocked(webNotesClient.getNote).mockRejectedValueOnce(new Error("offline"));
    renderPane();
    expect(screen.getByTestId("editor-skeleton")).toBeInTheDocument();
    fireEvent.click(await screen.findByTestId("note-editor-retry"));
    expect(webNotesClient.getNote).toHaveBeenCalledTimes(2);
  });

  it("shows not found when the note does not exist", async () => {
    vi.mocked(webNotesClient.getNote).mockRejectedValue(new ApiError(404, "NOT_FOUND", "missing"));
    renderPane();
    expect(await screen.findByTestId("note-editor-not-found")).toBeInTheDocument();
  });

  it("has no axe violations in preview and raw modes", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf() as never);
    const { container } = renderPane();
    await screen.findByTestId("note-title");
    expect(screen.queryByTestId("note-title-input")).toBeNull();
    const preview = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(preview.violations.map((v) => v.id)).toEqual([]);
    await openRaw();
    const raw = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(raw.violations).toEqual([]);
  });

  it("shows the share button to a person who manages the note", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf({ access: "manage" }) as never);
    renderPane();
    expect(await screen.findByTestId("note-share-button")).toBeInTheDocument();
  });

  it.each([["view"], ["edit"]])(
    "hides the share button and chip from a person with %s access",
    async (access) => {
      vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf({ access }) as never);
      vi.mocked(webNotesClient.listNoteShares).mockResolvedValue({
        shares: [{ sharedWithUserId: "user-2" }],
      } as never);
      renderPane();
      await screen.findByTestId("note-title");
      expect(screen.queryByTestId("note-share-button")).toBeNull();
      expect(screen.queryByTestId("note-shared-chip")).toBeNull();
      expect(webNotesClient.listNoteShares).not.toHaveBeenCalled();
    },
  );

  it("hides the share button for a trashed note", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(
      noteOf({ access: "manage", deletedAt: "2026-11-03T10:00:00.000Z" }) as never,
    );
    renderPane();
    await screen.findByTestId("note-title");
    expect(screen.queryByTestId("note-share-button")).toBeNull();
  });

  it("shows the shared chip when the note has at least one share", async () => {
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf({ access: "manage" }) as never);
    vi.mocked(webNotesClient.listNoteShares).mockResolvedValue({
      shares: [{ sharedWithUserId: "user-2" }],
    } as never);
    renderPane();
    expect(await screen.findByTestId("note-shared-chip")).toBeInTheDocument();
  });

  it("has no axe violations in the dark theme", async () => {
    document.documentElement.dataset.theme = "dark";
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf() as never);
    const { container } = renderPane();
    await screen.findByTestId("note-title");
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(results.violations).toEqual([]);
    delete document.documentElement.dataset.theme;
  });
});
