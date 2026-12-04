// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { ToastProvider } from "../toasts/toast-provider.js";
import { UploadQueueContext } from "./upload-queue-context/upload-queue-context.js";
import type { UploadAnnouncement, UploadQueue } from "./types.js";
import { useUploadToasts } from "./use-upload-toasts.js";

const queueWith = (announcement: UploadAnnouncement | null): UploadQueue => ({
  items: [],
  isIdle: true,
  lastDone: null,
  announcement,
  enqueue: () => undefined,
  enqueueVersion: () => undefined,
  isRetryable: () => false,
  retry: () => undefined,
  dismiss: () => undefined,
  clearFinished: () => undefined,
});

const UploadToastProbe = () => {
  useUploadToasts();
  return null;
};

const tree = (announcement: UploadAnnouncement | null): ReactElement => (
  <ToastProvider placement="bottom-start">
    <UploadQueueContext.Provider value={queueWith(announcement)}>
      <UploadToastProbe />
    </UploadQueueContext.Provider>
  </ToastProvider>
);

describe("useUploadToasts", () => {
  it("shows a success toast when an upload finishes", () => {
    const { rerender } = render(tree(null));

    rerender(
      tree({
        sequence: 2,
        textId: "files.upload.announceDone",
        name: "Holiday.txt",
        reasonTextId: null,
      }),
    );

    expect(screen.getByTestId("toast-polite-region")).toHaveTextContent(
      '"Holiday.txt" was uploaded.',
    );
  });

  it("shows an error toast with the reason when an upload fails", () => {
    const { rerender } = render(tree(null));

    rerender(
      tree({
        sequence: 3,
        textId: "files.upload.announceFailed",
        name: "Large video.mp4",
        reasonTextId: "files.errors.payloadTooLarge",
      }),
    );

    expect(screen.getByRole("alert")).toHaveTextContent('"Large video.mp4" could not be uploaded.');
    expect(screen.getByRole("alert")).toHaveTextContent("This file is too large to upload.");
  });

  it("shows no toast when an upload only starts", () => {
    const { rerender } = render(tree(null));

    rerender(
      tree({
        sequence: 1,
        textId: "files.upload.announceStart",
        name: "Holiday.txt",
        reasonTextId: null,
      }),
    );

    expect(screen.queryByTestId("toast")).not.toBeInTheDocument();
  });

  it("does not repeat a toast for an announcement it has already shown", () => {
    const finished = {
      sequence: 4,
      textId: "files.upload.announceDone",
      name: "Holiday.txt",
      reasonTextId: null,
    } as const;
    const { rerender } = render(tree(null));
    rerender(tree(finished));

    rerender(tree(finished));

    expect(screen.getAllByTestId("toast")).toHaveLength(1);
  });
});
