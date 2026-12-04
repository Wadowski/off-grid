// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UploadQueueLiveRegion } from "./upload-queue-live-region.js";

describe("UploadQueueLiveRegion", () => {
  it("announces politely when an upload starts", () => {
    render(
      <UploadQueueLiveRegion
        announcement={{
          sequence: 1,
          textId: "files.upload.announceStart",
          name: "Beach.jpg",
          reasonTextId: null,
        }}
      />,
    );

    const region = screen.getByTestId("upload-announcer");
    expect(region).toHaveAttribute("role", "status");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveTextContent("Uploading Beach.jpg");
  });

  it("leaves finished and failed uploads to the notifications", () => {
    render(
      <UploadQueueLiveRegion
        announcement={{
          sequence: 2,
          textId: "files.upload.announceFailed",
          name: "Beach.jpg",
          reasonTextId: "files.errors.payloadTooLarge",
        }}
      />,
    );

    expect(screen.getByTestId("upload-announcer")).toBeEmptyDOMElement();
  });

  it("is empty before any upload has changed state", () => {
    render(<UploadQueueLiveRegion announcement={null} />);

    expect(screen.getByTestId("upload-announcer")).toBeEmptyDOMElement();
  });
});
