// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { beforeEach, describe, expect, it, vi } from "vitest";
import { getContentTicketUrl } from "./files-api.js";
import { startNativeDownload } from "../downloads/start-native-download.js";
import { downloadFileVersion } from "./download-file-version.js";
import type { FileEntry, FileVersion } from "./types.js";

vi.mock("./files-api.js", () => ({ getContentTicketUrl: vi.fn() }));
vi.mock("../downloads/start-native-download.js", () => ({ startNativeDownload: vi.fn() }));

const FILE_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a" as FileEntry["id"];
const VERSION_ID = "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d" as FileVersion["id"];
const TICKET_URL = "http://localhost/api/file-content/ticket";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("downloadFileVersion", () => {
  it("starts a native download of the version through a ticket", async () => {
    vi.mocked(getContentTicketUrl).mockResolvedValue(TICKET_URL);

    await downloadFileVersion(FILE_ID, VERSION_ID, "Notes.txt");

    expect(getContentTicketUrl).toHaveBeenCalledWith(FILE_ID, {
      disposition: "attachment",
      versionId: VERSION_ID,
    });
    expect(startNativeDownload).toHaveBeenCalledWith(TICKET_URL, "Notes.txt");
  });
});
