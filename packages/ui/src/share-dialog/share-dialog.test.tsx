// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, within } from "@testing-library/react";
import i18next from "i18next";
import type { ReactElement } from "react";
import { createRef } from "react";
import { I18nextProvider } from "react-i18next";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { ShareDialog } from "./share-dialog.js";
import type {
  ShareDialogLabels,
  ShareDialogProps,
  ShareTargetsState,
  SharesState,
} from "./types.js";

const originalShowModal = HTMLDialogElement.prototype.showModal;

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function openDialog(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  });
});

afterAll(() => {
  HTMLDialogElement.prototype.showModal = originalShowModal;
});

const i18n = i18next.createInstance();
await i18n.init({
  lng: "en",
  resources: {
    en: {
      translation: {
        "test.title": "Share this thing",
        "test.close": "Close",
        "test.ownerPersonal": "Owned by you",
        "test.ownerFamily": "Owned by {{name}}",
        "test.ownerFamilyUnnamed": "Owned by the family",
        "test.addSection": "Add a person",
        "test.searchLabel": "Search people",
        "test.searchPlaceholder": "Search by name",
        "test.searchFailed": "Search failed",
        "test.searchEmpty": "No one found",
        "test.loadMore": "Load more",
        "test.levelLabel": "Access",
        "test.levelView": "Can view",
        "test.levelEdit": "Can edit",
        "test.add": "Share",
        "test.adding": "Sharing",
        "test.listHeading": "People with access",
        "test.listFailed": "Could not load",
        "test.listEmpty": "Not shared yet",
        "test.retry": "Try again",
        "test.removeRow": "Remove {{name}}",
      },
    },
  },
});

const labels: ShareDialogLabels = {
  title: "test.title",
  close: "test.close",
  ownerPersonal: "test.ownerPersonal",
  ownerFamily: "test.ownerFamily",
  ownerFamilyUnnamed: "test.ownerFamilyUnnamed",
  addSection: "test.addSection",
  searchLabel: "test.searchLabel",
  searchPlaceholder: "test.searchPlaceholder",
  searchFailed: "test.searchFailed",
  searchEmpty: "test.searchEmpty",
  loadMore: "test.loadMore",
  levelLabel: "test.levelLabel",
  levelView: "test.levelView",
  levelEdit: "test.levelEdit",
  add: "test.add",
  adding: "test.adding",
  listHeading: "test.listHeading",
  listFailed: "test.listFailed",
  listEmpty: "test.listEmpty",
  retry: "test.retry",
  removeRowLabel: (name) => `Remove ${name}`,
};

const sharesOf = (overrides: Partial<SharesState> = {}): SharesState => ({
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

const searchOf = (overrides: Partial<ShareTargetsState> = {}): ShareTargetsState => ({
  query: "",
  setQuery: vi.fn(),
  status: "ready",
  targets: [],
  nextCursor: null,
  loadingMore: false,
  loadMoreFailed: false,
  loadMore: vi.fn(),
  retry: vi.fn(),
  ...overrides,
});

const renderDialog = (overrides: Partial<ShareDialogProps> = {}) => {
  const props: ShareDialogProps = {
    labels,
    testId: "test-share-dialog",
    narrow: false,
    dialogRef: createRef<HTMLDialogElement>(),
    isFamily: false,
    ownerLabel: null,
    search: searchOf(),
    sharing: sharesOf(),
    onClose: vi.fn(),
    onDismissRequest: vi.fn(),
    onCloseButtonClick: vi.fn(),
    ...overrides,
  };
  const element: ReactElement = (
    <I18nextProvider i18n={i18n}>
      <ShareDialog {...props} />
    </I18nextProvider>
  );
  return { ...render(element), props };
};

describe("ShareDialog", () => {
  it("names the owner as the person when the list is personal", () => {
    renderDialog();

    expect(screen.getByTestId("share-owner-line")).toHaveTextContent("Owned by you");
  });

  it("names the family that owns a family list", () => {
    renderDialog({ isFamily: true, ownerLabel: "Lakeside" });

    expect(screen.getByTestId("share-owner-line")).toHaveTextContent("Owned by Lakeside");
  });

  it("shows the empty hint when nothing is shared", () => {
    renderDialog();

    expect(screen.getByText("Not shared yet")).toBeInTheDocument();
  });

  it("lists each share with a remove button that calls back with the user id", () => {
    const remove = vi.fn();
    renderDialog({
      sharing: sharesOf({
        shares: [{ sharedWithUserId: "u1", sharedWithDisplayName: "Ben", accessType: "view" }],
        remove,
      }),
    });

    const row = screen.getByTestId("share-row");
    fireEvent.click(within(row).getByRole("button", { name: "Remove Ben" }));

    expect(remove).toHaveBeenCalledWith("u1");
  });

  it("shows the action error as an alert", () => {
    renderDialog({ sharing: sharesOf({ actionErrorTextId: "test.retry" }) });

    expect(screen.getByRole("alert")).toHaveTextContent("Try again");
  });

  it("calls back when the close button is pressed", () => {
    const onCloseButtonClick = vi.fn();
    renderDialog({ onCloseButtonClick });

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onCloseButtonClick).toHaveBeenCalledTimes(1);
  });
});
