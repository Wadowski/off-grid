// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Drive } from "../../../../files/types.js";
import type { FilesOutletContext } from "../../../../layouts/files-layout/types.js";
import { FilesIndexRedirect } from "./files-index-redirect.js";

const PERSONAL_DRIVE_ID = "3a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const FAMILY_DRIVE_ID = "5c6d7e8f-9a0b-4c1d-8e2f-3a4b5c6d7e8f";
const PERSONAL: Drive = {
  id: PERSONAL_DRIVE_ID,
  familyId: null,
  name: "Personal",
  createdAt: "2026-01-01T00:00:00.000Z",
} as Drive;
const FAMILY: Drive = {
  id: FAMILY_DRIVE_ID,
  familyId: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  name: "The Smiths",
  createdAt: "2026-01-02T00:00:00.000Z",
} as Drive;

const contextWith = (overrides: Partial<FilesOutletContext>): FilesOutletContext => ({
  drives: [],
  status: "ready",
  errorTextId: null,
  activeDriveId: null,
  trashActive: false,
  onRetry: vi.fn(),
  selectedFileId: null,
  filesChangedCount: 0,
  onSelectFile: vi.fn(),
  onClearSelection: vi.fn(),
  onFilesChanged: vi.fn(),
  onDropTargetChange: vi.fn(),
  ...overrides,
});

const BackButton = () => {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(-1)}>
      go back
    </button>
  );
};

const renderIndexWith = (context: FilesOutletContext, history = ["/files"]) =>
  render(
    <MemoryRouter initialEntries={history}>
      <Routes>
        <Route path="/previous" element={<p>previous page</p>} />
        <Route path="/files" element={<Outlet context={context} />}>
          <Route index element={<FilesIndexRedirect />} />
          <Route
            path=":driveId/folder/:folderId?"
            element={
              <>
                <p>drive root</p>
                <BackButton />
              </>
            }
          />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("FilesIndexRedirect", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the folder loading placeholder while the drives load", () => {
    renderIndexWith(contextWith({ status: "loading", drives: [] }));

    expect(screen.getByTestId("files-folder-loading")).toBeInTheDocument();
    expect(screen.queryByText("drive root")).not.toBeInTheDocument();
  });

  it("opens the personal drive root when the drives are loaded", () => {
    renderIndexWith(contextWith({ drives: [FAMILY, PERSONAL] }));

    expect(screen.getByText("drive root")).toBeInTheDocument();
  });

  it("replaces the bare Files address so Back does not return to it", () => {
    renderIndexWith(contextWith({ drives: [PERSONAL] }), ["/previous", "/files"]);

    fireEvent.click(screen.getByRole("button", { name: "go back" }));

    expect(screen.getByText("previous page")).toBeInTheDocument();
  });

  it("shows the retry view with the error when the drives fail to load", () => {
    const onRetry = vi.fn();
    renderIndexWith(contextWith({ status: "failed", errorTextId: "files.errors.failed", onRetry }));

    expect(screen.getByTestId("files-load-failed")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("files-retry"));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows the not-found view when no personal drive is listed", () => {
    renderIndexWith(contextWith({ drives: [FAMILY] }));

    expect(screen.getByTestId("folder-not-found")).toBeInTheDocument();
    expect(screen.queryByText("drive root")).not.toBeInTheDocument();
  });
});
