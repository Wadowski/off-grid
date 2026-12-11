// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { NoteEditorBody } from "./note-editor-body.js";
import { ToastProvider } from "../../../../../../toasts/toast-provider.js";
import type { NoteEditorBodyProps } from "./types.js";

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

const renderBody = (overrides: Partial<NoteEditorBodyProps> = {}) => {
  const props: NoteEditorBodyProps = {
    note: { tags: [], createdAt: "2026-11-02T10:00:00.000Z" } as never,
    owner: "personal",
    folder: "folder-1",
    noteId: "note-1",
    familyId: null,
    draft: { title: "Gift ideas", content: "Wooden spoon" },
    readOnly: false,
    saveStatus: "saved",
    breadcrumb: { kind: "folder", name: "Recipes" },
    ownerLabel: "Personal",
    isFamily: false,
    phone: false,
    backTarget: { to: "/notes/personal/folder-1", label: { kind: "folder", name: "Recipes" } },
    onSetTitle: vi.fn(),
    onSetContent: vi.fn(),
    onFlush: vi.fn(),
    canToggleTodo: false,
    onToggleTodo: vi.fn(),
    onReload: vi.fn(),
    onKeepCopy: vi.fn(),
    ...overrides,
  };
  render(
    <MemoryRouter>
      <ToastProvider placement="bottom-start">
        <NoteEditorBody {...props} />
      </ToastProvider>
    </MemoryRouter>,
  );
};

describe("NoteEditorBody", () => {
  it("keeps the desktop header and a floating toolbar on desktop", () => {
    renderBody();
    expect(screen.getByTestId("editor-header")).toBeInTheDocument();
    expect(screen.queryByTestId("mobile-editor-header")).not.toBeInTheDocument();
    expect(screen.getByTestId("formatting-toolbar")).toHaveStyle({ position: "sticky" });
  });

  it("renders the phone top bar with the back link and a docked toolbar on a phone", () => {
    renderBody({ phone: true });
    expect(screen.getByTestId("mobile-editor-header")).toBeInTheDocument();
    expect(screen.queryByTestId("editor-header")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Recipes" })).toBeInTheDocument();
    expect(screen.getByTestId("formatting-toolbar")).toHaveStyle({ position: "fixed" });
  });

  it("shows the save indicator under the phone top bar", () => {
    renderBody({ phone: true, saveStatus: "saved" });
    expect(screen.getByTestId("note-save-indicator")).toBeInTheDocument();
  });

  it("hides the toolbar and the save indicator on a phone for a read-only note", () => {
    renderBody({ phone: true, readOnly: true });
    expect(screen.queryByTestId("formatting-toolbar")).not.toBeInTheDocument();
    expect(screen.queryByTestId("note-save-indicator")).not.toBeInTheDocument();
  });
});
