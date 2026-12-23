// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { withFilesSharedCoverContext } from "./with-files-shared-cover-context.js";

describe("withFilesSharedCoverContext", () => {
  it("sets the shared cover file for the current transaction only", async () => {
    const $executeRawUnsafe = vi.fn().mockResolvedValue(1);

    await withFilesSharedCoverContext({ $executeRawUnsafe }, "file-1");

    expect($executeRawUnsafe).toHaveBeenCalledExactlyOnceWith(
      "SELECT set_config('app.files_shared_cover_file_id', $1, true)",
      "file-1",
    );
  });
});
