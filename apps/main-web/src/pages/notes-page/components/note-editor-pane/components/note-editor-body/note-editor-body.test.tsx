// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { type ReactNode, useState } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../../../../../api/web-api-client.js";
import { PhoneChromeContext } from "../../../../../../layouts/app-shell/phone-chrome/phone-chrome-context.js";
import { NoteEditorBody } from "./note-editor-body.js";
import { ToastProvider } from "../../../../../../toasts/toast-provider.js";
import type { NoteEditorBodyProps } from "./types.js";

const keyboard = vi.hoisted(() => ({ insetPx: 0 }));

vi.mock("../../../../../../notes/editor/use-keyboard-inset.js", () => ({
  useKeyboardInset: () => keyboard.insetPx,
}));

vi.mock("../../../../../../api/web-api-client.js", () => ({
  webNotesClient: { listNoteMentionables: vi.fn() },
  webRelationsClient: { listCrossEntityLinks: vi.fn().mockResolvedValue([]) },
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

const renderBody = (overrides: Partial<NoteEditorBodyProps> = {}) => {
  const props: NoteEditorBodyProps = {
    note: { tags: [], createdAt: "2026-11-02T10:00:00.000Z" } as never,
    owner: "personal",
    folder: "folder-1",
    noteId: "note-1",
    familyId: null,
    draft: { title: "Gift ideas", content: "Wooden spoon" },
    initialMode: "preview",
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
  it("offers no toolbar while the note is shown rendered", () => {
    renderBody();
    expect(screen.queryByTestId("formatting-toolbar")).not.toBeInTheDocument();
  });

  it("keeps the desktop header and a sticky toolbar above the raw source on desktop", () => {
    renderBody({ initialMode: "raw" });
    expect(screen.getByTestId("editor-header")).toBeInTheDocument();
    expect(screen.queryByTestId("mobile-editor-header")).not.toBeInTheDocument();
    expect(screen.getByTestId("formatting-toolbar")).toHaveStyle({ position: "sticky" });
  });

  it("renders the phone top bar with the back link and a docked toolbar on a phone", () => {
    renderBody({ phone: true, initialMode: "raw" });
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

const TabBarHarness = ({ children }: { children: ReactNode }) => {
  const [tabBarHidden, setTabBarHidden] = useState(false);
  return (
    <PhoneChromeContext.Provider value={{ tabBarHidden, setTabBarHidden }}>
      <span data-testid="tab-bar-flag">{String(tabBarHidden)}</span>
      {children}
    </PhoneChromeContext.Provider>
  );
};

const renderPhoneEditor = () =>
  render(<TabBarHarness>{bodyOf(propsOf({ phone: true, initialMode: "raw" }))}</TabBarHarness>);

describe("NoteEditorBody phone tab bar", () => {
  beforeEach(() => {
    keyboard.insetPx = 0;
  });

  afterEach(() => {
    keyboard.insetPx = 0;
  });

  it("keeps the tab bar and docks the toolbar directly above it while the keyboard is closed", () => {
    renderPhoneEditor();
    expect(screen.getByTestId("tab-bar-flag")).toHaveTextContent("false");
    expect(screen.getByTestId("formatting-toolbar").style.bottom).toContain("4.5rem");
  });

  it("hides the tab bar and docks the toolbar on the keyboard while the keyboard is open", () => {
    keyboard.insetPx = 300;
    renderPhoneEditor();
    expect(screen.getByTestId("tab-bar-flag")).toHaveTextContent("true");
    expect(screen.getByTestId("formatting-toolbar")).toHaveStyle({ bottom: "300px" });
  });
});

const BEN = { userId: "ben", displayName: "Ben" };

const bodyOf = (props: NoteEditorBodyProps) => (
  <MemoryRouter>
    <ToastProvider placement="bottom-start">
      <NoteEditorBody {...props} />
    </ToastProvider>
  </MemoryRouter>
);

const rawPropsOf = (overrides: Partial<NoteEditorBodyProps> = {}): NoteEditorBodyProps => ({
  ...propsOf(),
  familyId: "family-1" as NoteEditorBodyProps["familyId"],
  draft: { title: "Weekly menu", content: "Pasta " },
  ...overrides,
});

const propsOf = (overrides: Partial<NoteEditorBodyProps> = {}): NoteEditorBodyProps => ({
  note: { id: "note-1", tags: [], createdAt: "2026-11-02T10:00:00.000Z" } as never,
  owner: "personal",
  folder: "folder-1",
  noteId: "note-1",
  familyId: null,
  draft: { title: "Gift ideas", content: "Wooden spoon" },
  initialMode: "preview",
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
});

describe("NoteEditorBody mention picker", () => {
  it("offers the people of the audience after an at sign and writes the picked name", async () => {
    vi.mocked(webNotesClient.listNoteMentionables).mockResolvedValue({ users: [BEN] } as never);
    const onSetContent = vi.fn();
    const props = rawPropsOf({ onSetContent });
    const { rerender } = render(bodyOf(props));
    fireEvent.click(screen.getByRole("button", { name: "Raw" }));
    const textarea = screen.getByTestId("note-raw-editor");

    fireEvent.change(textarea, { target: { value: "Pasta @" } });

    expect(onSetContent).toHaveBeenLastCalledWith("Pasta @");
    expect(await screen.findByRole("option", { name: /Ben/ })).toBeInTheDocument();
    expect(webNotesClient.listNoteMentionables).toHaveBeenCalledWith("note-1", "family-1");
    expect(textarea).toHaveAttribute("aria-expanded", "true");

    rerender(bodyOf({ ...props, draft: { title: "Weekly menu", content: "Pasta @" } }));
    fireEvent.click(screen.getByRole("option", { name: /Ben/ }));

    expect(onSetContent).toHaveBeenLastCalledWith("Pasta @Ben ");
  });

  it("does not open for a note that is read-only", async () => {
    vi.mocked(webNotesClient.listNoteMentionables).mockResolvedValue({ users: [BEN] } as never);
    render(bodyOf(rawPropsOf({ readOnly: true })));
    fireEvent.click(screen.getByRole("button", { name: "Raw" }));

    fireEvent.change(screen.getByTestId("note-raw-editor"), { target: { value: "Pasta @" } });

    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });
});
