// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../../../../../api/web-api-client.js";
import type { NoteSharesState } from "../../../../../../notes/shares/types.js";
import { NoteShareDialog } from "./note-share-dialog.js";

const viewport = vi.hoisted(() => ({ narrow: false }));

const originalShowModal = HTMLDialogElement.prototype.showModal;

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function openDialog(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  });
});

afterAll(() => {
  HTMLDialogElement.prototype.showModal = originalShowModal;
});

vi.mock("../../../../../../api/web-api-client.js", () => ({
  webNotesClient: { listNoteShareTargets: vi.fn() },
}));

vi.mock("../../../../../../media/use-is-narrow.js", () => ({
  useIsNarrow: () => viewport.narrow,
}));

const share = (userId: string, name: string, accessType: "view" | "edit" = "view") =>
  ({ sharedWithUserId: userId, sharedWithDisplayName: name, accessType }) as never;

const sharingOf = (overrides: Partial<NoteSharesState> = {}): NoteSharesState => ({
  loadStatus: "ready",
  shares: [],
  pendingUserId: null,
  actionErrorTextId: null,
  reload: vi.fn(),
  share: vi.fn(async () => true),
  changeLevel: vi.fn(),
  remove: vi.fn(),
  ...overrides,
});

const renderDialog = (
  sharing: NoteSharesState,
  props: { isFamily?: boolean; ownerLabel?: string | null } = {},
) =>
  render(
    <NoteShareDialog
      isFamily={props.isFamily ?? false}
      ownerLabel={props.ownerLabel ?? null}
      familyId={undefined}
      sharing={sharing}
      onClose={vi.fn()}
    />,
  );

const targetPage = (names: string[]) => ({
  users: names.map((name) => ({ userId: name.toLowerCase(), displayName: name })),
  nextCursor: null,
});

describe("NoteShareDialog", () => {
  beforeEach(() => {
    viewport.narrow = false;
    vi.mocked(webNotesClient.listNoteShareTargets).mockReset();
    vi.mocked(webNotesClient.listNoteShareTargets).mockResolvedValue(
      targetPage(["Ben", "Cara"]) as never,
    );
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the personal owner at the top", async () => {
    renderDialog(sharingOf());
    expect(await screen.findByTestId("share-owner-line")).toHaveTextContent("Owned by you");
  });

  it("shows the family name as owner of a family note", async () => {
    renderDialog(sharingOf(), { isFamily: true, ownerLabel: "Home" });
    expect(await screen.findByTestId("share-owner-line")).toHaveTextContent("Owned by Home");
  });

  it("shows a skeleton while the shares load", () => {
    renderDialog(sharingOf({ loadStatus: "loading" }));
    expect(screen.getByTestId("share-list-skeleton")).toBeInTheDocument();
  });

  it("shows the empty state when the note is not shared", () => {
    renderDialog(sharingOf());
    expect(screen.getByText("Not shared with anyone yet.")).toBeInTheDocument();
  });

  it("offers a retry when the shares fail to load", () => {
    const sharing = sharingOf({ loadStatus: "failed" });
    renderDialog(sharing);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(sharing.reload).toHaveBeenCalled();
  });

  it("changes the level of a share", () => {
    const sharing = sharingOf({ shares: [share("ben", "Ben")] });
    renderDialog(sharing);
    fireEvent.change(screen.getByRole("combobox", { name: "Access level" }), {
      target: { value: "edit" },
    });
    expect(sharing.changeLevel).toHaveBeenCalledWith("ben", "edit");
  });

  it("removes a share", () => {
    const sharing = sharingOf({ shares: [share("ben", "Ben")] });
    renderDialog(sharing);
    fireEvent.click(screen.getByRole("button", { name: "Remove Ben" }));
    expect(sharing.remove).toHaveBeenCalledWith("ben");
  });

  it("shows the refusal message for a person who cannot be chosen", () => {
    renderDialog(sharingOf({ actionErrorTextId: "notes.share.targetRefused" }));
    expect(screen.getByRole("alert")).toHaveTextContent("This person cannot be chosen.");
  });

  it("shares with the chosen person at the chosen level", async () => {
    const sharing = sharingOf();
    renderDialog(sharing);
    fireEvent.change(screen.getByLabelText("Search people"), { target: { value: "Ben" } });
    const results = await screen.findByTestId("share-target-results");
    fireEvent.click(within(results).getByRole("button", { name: /Ben/ }));
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    await waitFor(() => expect(sharing.share).toHaveBeenCalledWith("ben", "view"));
  });

  it("does not offer people who already have a share", async () => {
    vi.mocked(webNotesClient.listNoteShareTargets).mockResolvedValue(targetPage(["Ben"]) as never);
    renderDialog(sharingOf({ shares: [share("ben", "Ben")] }));
    expect(await screen.findByText("No people found.")).toBeInTheDocument();
  });

  it("offers a retry in place of load more when the next page fails", async () => {
    vi.mocked(webNotesClient.listNoteShareTargets)
      .mockResolvedValueOnce({
        users: [{ userId: "ben", displayName: "Ben" }],
        nextCursor: "next",
      } as never)
      .mockRejectedValueOnce(new TypeError("offline"));
    renderDialog(sharingOf());
    const results = await screen.findByTestId("share-target-results");
    fireEvent.click(within(results).getByRole("button", { name: "Load more" }));
    expect(await within(results).findByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(within(results).getByRole("button", { name: /Ben/ })).toBeInTheDocument();
  });

  it("opens as a bottom sheet on a narrow viewport", async () => {
    viewport.narrow = true;
    renderDialog(sharingOf());
    expect(await screen.findByTestId("note-share-dialog")).toBeInTheDocument();
  });
});
