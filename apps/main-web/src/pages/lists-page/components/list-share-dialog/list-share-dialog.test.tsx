// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ApiError } from "@offgrid/api-client";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../../../api/web-api-client.js";
import { ListShareDialog } from "./list-share-dialog.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webListsClient: {
    listListShares: vi.fn(),
    listListShareTargets: vi.fn(),
    shareList: vi.fn(),
    updateListShare: vi.fn(),
    removeListShare: vi.fn(),
  },
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

const SHARES = {
  shares: [{ sharedWithUserId: "ben", sharedWithDisplayName: "Ben", accessType: "view" }],
};

const renderDialog = (onClose = vi.fn()) => {
  render(<ListShareDialog listId="l1" familyId={undefined} ownerLabel={null} onClose={onClose} />);
  return { onClose };
};

describe("ListShareDialog", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.listListShares)
      .mockReset()
      .mockResolvedValue({ shares: [] } as never);
    vi.mocked(webListsClient.listListShareTargets)
      .mockReset()
      .mockResolvedValue({
        users: [{ userId: "cara", displayName: "Cara" }],
        nextCursor: null,
      } as never);
    vi.mocked(webListsClient.shareList)
      .mockReset()
      .mockResolvedValue({} as never);
    vi.mocked(webListsClient.removeListShare).mockReset();
  });

  afterEach(cleanup);

  it("says who owns the list and that it is not shared yet", async () => {
    renderDialog();

    expect(await screen.findByText("Not shared with anyone yet.")).toBeInTheDocument();
    expect(screen.getByTestId("share-owner-line")).toHaveTextContent("Owned by you");
  });

  it("shares the list with the chosen person for viewing", async () => {
    renderDialog();
    const results = await screen.findByTestId("share-target-results");

    fireEvent.click(within(results).getByRole("button", { name: /Cara/ }));
    fireEvent.click(screen.getByRole("button", { name: "Share" }));

    await waitFor(() =>
      expect(webListsClient.shareList).toHaveBeenCalledWith(
        "l1",
        { sharedWithUserId: "cara", accessType: "view" },
        undefined,
      ),
    );
  });

  it("shares the list for editing when that level is chosen first", async () => {
    renderDialog();
    const results = await screen.findByTestId("share-target-results");

    fireEvent.click(within(results).getByRole("button", { name: /Cara/ }));
    fireEvent.click(screen.getByTestId("segmented-option-edit"));
    fireEvent.click(screen.getByRole("button", { name: "Share" }));

    await waitFor(() =>
      expect(webListsClient.shareList).toHaveBeenCalledWith(
        "l1",
        { sharedWithUserId: "cara", accessType: "edit" },
        undefined,
      ),
    );
  });

  it("explains a refused change with the list wording", async () => {
    vi.mocked(webListsClient.listListShares).mockResolvedValue(SHARES as never);
    vi.mocked(webListsClient.removeListShare).mockRejectedValue(
      new ApiError(403, "FORBIDDEN", "no"),
    );
    renderDialog();

    fireEvent.click(await screen.findByRole("button", { name: "Remove Ben" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("You cannot change this share.");
  });

  it("closes when it is dismissed", async () => {
    const { onClose } = renderDialog();

    fireEvent.click(await screen.findByRole("button", { name: "Close" }));

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });
});
